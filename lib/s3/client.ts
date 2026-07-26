import { AwsClient } from "aws4fetch";

export interface S3ClientConfig {
  endpoint: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  region?: string;
  publicDomain?: string;
  pathPrefix?: string;
  cacheControl: string;
}

/**
 * 根据 S3 响应状态码生成用户友好的错误信息
 */
function s3ErrorMessage(status: number, operation: string, rawText?: string): string {
  switch (status) {
    case 400:
      return `S3 ${operation} gagal (400): Parameter permintaan salah. Periksa format endpoint dan nama bucket.`;
    case 403:
      return `S3 ${operation} gagal (403): Autentikasi gagal atau hak akses tidak cukup. Periksa Access Key ID dan Secret Access Key.`;
    case 404:
      return `S3 ${operation} gagal (404): Bucket atau sumber daya tidak ditemukan. Periksa nama bucket dan region.`;
    case 405:
      return `S3 ${operation} gagal (405): Operasi tidak diizinkan. Periksa alamat endpoint.`;
    case 429:
      return `S3 ${operation} gagal (429): Permintaan terlalu sering, terkena rate limit. Coba lagi nanti.`;
    case 500:
    case 502:
    case 503:
      return `S3 ${operation} gagal (${status}): Layanan penyimpanan tidak tersedia. Coba lagi nanti.`;
    default:
      return `S3 ${operation} gagal (${status}): ${rawText || "kesalahan tidak diketahui"}. Periksa konfigurasi S3.`;
  }
}

export class S3Client {
  private client: AwsClient;
  private config: S3ClientConfig;

  constructor(config: S3ClientConfig) {
    this.config = config;
    this.client = new AwsClient({
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
      service: "s3",
      region: config.region || "auto",
    });
  }

  /**
   * Build the full S3 URL for a given key
   */
  private buildUrl(key: string): string {
    const endpoint = this.config.endpoint.replace(/\/$/, "");
    const bucket = this.config.bucketName;

    // Virtual-hosted-style: bucket already in hostname
    // e.g., https://v50-free.s3.us-west-004.backblazeb2.com
    // URL: https://v50-free.s3.us-west-004.backblazeb2.com/key
    if (endpoint.includes(`://${bucket}.`)) {
      return `${endpoint}/${key}`;
    }

    // Path-style: https://s3.amazonaws.com/bucket/key
    return `${endpoint}/${bucket}/${key}`;
  }

  /**
   * Build the public URL for accessing a file
   */
  buildPublicUrl(key: string): string {
    if (this.config.publicDomain) {
      const domain = this.config.publicDomain.replace(/\/$/, "");
      return `${domain}/${key}`;
    }
    return this.buildUrl(key);
  }

  /**
   * Build the full key with optional path prefix
   */
  buildKey(filename: string, path?: string): string {
    const prefix = this.config.pathPrefix?.replace(/^\/|\/$/g, "") || "";
    const dir = path?.replace(/^\/|\/$/g, "") || "";

    let key = "";
    if (prefix) key += prefix + "/";
    if (dir) key += dir + "/";
    key += filename;

    return key;
  }

  /**
   * Test S3 connectivity and permissions
   * Attempts to list objects (max 1) to verify credentials and bucket access
   */
  async testConnection(): Promise<{ ok: boolean; message: string }> {
    const endpoint = this.config.endpoint.replace(/\/$/, "");
    const bucket = this.config.bucketName;

    // Build list-objects URL
    let listUrl: string;
    if (endpoint.includes(`://${bucket}.`)) {
      listUrl = `${endpoint}/?list-type=2&max-keys=1`;
    } else {
      listUrl = `${endpoint}/${bucket}/?list-type=2&max-keys=1`;
    }

    try {
      const response = await this.client.fetch(listUrl, { method: "GET" });

      if (!response.ok) {
        const text = await response.text().catch(() => "");
        return { ok: false, message: s3ErrorMessage(response.status, "uji koneksi", text) };
      }

      return { ok: true, message: `Koneksi berhasil! Bucket "${bucket}" dapat diakses normal.` };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes("fetch") || msg.includes("network") || msg.includes("ENOTFOUND")) {
        return { ok: false, message: `Uji koneksi S3 gagal: tidak dapat terhubung ke ${endpoint}. Periksa alamat endpoint dan koneksi jaringan.` };
      }
      return { ok: false, message: `Uji koneksi S3 gagal: ${msg}` };
    }
  }

  /**
   * Upload a file to S3
   */
  async putObject(key: string, body: ArrayBuffer | Uint8Array | string, contentType: string): Promise<Response> {
    const url = this.buildUrl(key);

    const headers: Record<string, string> = {
      "Content-Type": contentType,
      "Cache-Control": this.config.cacheControl,
    };

    let response: Response;
    try {
      response = await this.client.fetch(url, {
        method: "PUT",
        headers,
        body: typeof body === "string" ? body : body as any,
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes("fetch") || msg.includes("network") || msg.includes("ENOTFOUND")) {
        throw new Error(`S3 unggah gagal: tidak dapat terhubung ke layanan penyimpanan. Periksa endpoint dan koneksi jaringan.`);
      }
      throw new Error(`S3 unggah gagal: ${msg}`);
    }

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      throw new Error(s3ErrorMessage(response.status, "unggah", text));
    }

    return response;
  }

  /**
   * Get an object from S3 (for proxying)
   * @param key S3 object key
   * @param timeoutMs Request timeout in milliseconds (default 10s)
   */
  async getObject(key: string, timeoutMs = 10_000): Promise<Response> {
    const url = this.buildUrl(key);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    let response: Response;
    try {
      response = await this.client.fetch(url, {
        method: "GET",
        signal: controller.signal,
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (error instanceof DOMException && error.name === "AbortError") {
        throw new Error(`S3 ambil file timeout (${timeoutMs}ms): Layanan penyimpanan merespon terlalu lambat, coba lagi nanti.`);
      }
      if (msg.includes("fetch") || msg.includes("network") || msg.includes("ENOTFOUND")) {
        throw new Error(`S3 ambil file gagal: tidak dapat terhubung ke layanan penyimpanan. Periksa endpoint dan koneksi jaringan.`);
      }
      throw new Error(`S3 ambil file gagal: ${msg}`);
    } finally {
      clearTimeout(timer);
    }

    return response;
  }

  /**
   * Delete an object from S3
   */
  async deleteObject(key: string): Promise<void> {
    const url = this.buildUrl(key);

    let response: Response;
    try {
      response = await this.client.fetch(url, { method: "DELETE" });
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes("fetch") || msg.includes("network") || msg.includes("ENOTFOUND")) {
        throw new Error(`S3 hapus gagal: tidak dapat terhubung ke layanan penyimpanan. Periksa endpoint dan koneksi jaringan.`);
      }
      throw new Error(`S3 hapus gagal: ${msg}`);
    }

    // 404 is expected for idempotent delete (file already gone), silently ignore
    if (response.status === 404) {
      return;
    }

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      throw new Error(s3ErrorMessage(response.status, "hapus", text));
    }
  }

  /**
   * Check if an object exists (HEAD request)
   */
  async headObject(key: string): Promise<{ exists: boolean; contentType?: string; contentLength?: number }> {
    const url = this.buildUrl(key);

    let response: Response;
    try {
      response = await this.client.fetch(url, { method: "HEAD" });
    } catch {
      return { exists: false };
    }

    // 404 means file does not exist
    if (response.status === 404) {
      return { exists: false };
    }

    // Other non-OK responses are real errors, not "not found"
    if (!response.ok) {
      throw new Error(s3ErrorMessage(response.status, "query"));
    }

    return {
      exists: true,
      contentType: response.headers.get("Content-Type") || undefined,
      contentLength: response.headers.get("Content-Length")
        ? parseInt(response.headers.get("Content-Length")!, 10)
        : undefined,
    };
  }
}

/**
 * Create an S3Client from a database config record
 */
export function createS3ClientFromConfig(config: {
  endpoint: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  region?: string | null;
  publicDomain?: string | null;
  pathPrefix?: string | null;
  cacheControl?: string | null;
}): S3Client {
  return new S3Client({
    endpoint: config.endpoint,
    accessKeyId: config.accessKeyId,
    secretAccessKey: config.secretAccessKey,
    bucketName: config.bucketName,
    region: config.region || "auto",
    publicDomain: config.publicDomain || undefined,
    pathPrefix: config.pathPrefix || undefined,
    cacheControl: config.cacheControl ?? "",
  });
}

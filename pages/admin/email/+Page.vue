<template>
  <section class="space-y-6">
    <div class="flex items-center justify-between gap-4 max-md:flex-col max-md:items-start">
      <div>
        <h1 class="text-2xl font-bold">Kelola Email</h1>
        <p class="text-sm text-base-content/70">Konfigurasi saluran pengiriman email, pengaturan notifikasi, daftar log, dan template.</p>
      </div>
    </div>

    <div role="tablist" class="tabs tabs-border">
      <a role="tab" class="tab" :class="{ 'tab-active': activeTab === 'stats' }" @click="activeTab = 'stats'">Statistik</a>
      <a role="tab" class="tab" :class="{ 'tab-active': activeTab === 'config' }" @click="activeTab = 'config'">Konfigurasi</a>
      <a role="tab" class="tab" :class="{ 'tab-active': activeTab === 'list' }" @click="activeTab = 'list'">Log</a>
      <a role="tab" class="tab" :class="{ 'tab-active': activeTab === 'template' }" @click="activeTab = 'template'">Template</a>
    </div>

    <!-- ==================== 统计 ==================== -->
    <section v-if="activeTab === 'stats'" class="space-y-4">
      <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <article v-for="metric in metrics" :key="metric.label" class="card bg-base-100 shadow-sm">
          <div class="card-body">
            <div class="text-sm text-base-content/60">{{ metric.label }}</div>
            <div class="text-3xl font-bold">{{ metric.value }}</div>
          </div>
        </article>
      </div>
    </section>

    <!-- ==================== 配置 ==================== -->
    <section v-if="activeTab === 'config'" class="space-y-6">
      <!-- 1. 消息推送配置 -->
      <section class="card bg-base-100 shadow-sm">
        <div class="card-body space-y-4">
          <div class="flex items-center justify-between gap-4">
            <div>
              <h2 class="text-xl font-semibold">Pengaturan Notifikasi</h2>
              <p class="text-sm text-base-content/70">Sakelar notifikasi global, berlaku untuk kantor pos yang sedang aktif.</p>
            </div>
          </div>
          <div class="space-y-2">
            <h3 class="font-semibold text-base-content/80">Kirim ke Pelanggan</h3>
            <div class="grid gap-4 md:grid-cols-3">
              <label class="label cursor-pointer justify-start gap-3">
                <input v-model="pushSettings.customerSendOrderPaidEmail" type="checkbox" class="checkbox checkbox-primary checkbox-sm" />
                <span class="label-text font-medium">Kirim saat Pembayaran Berhasil</span>
              </label>
              <label class="label cursor-pointer justify-start gap-3">
                <input v-model="pushSettings.customerSendDeliverySuccessEmail" type="checkbox" class="checkbox checkbox-primary checkbox-sm" />
                <span class="label-text font-medium">Kirim saat Pengiriman Berhasil</span>
              </label>
              <label class="label cursor-pointer justify-start gap-3">
                <input v-model="pushSettings.customerSendDeliveryFailedEmail" type="checkbox" class="checkbox checkbox-primary checkbox-sm" />
                <span class="label-text font-medium">Kirim saat Pengiriman Gagal</span>
              </label>
            </div>
          </div>

          <div class="space-y-2 mt-4">
            <h3 class="font-semibold text-base-content/80">Kirim ke Admin (perlu mengatur email di profil)</h3>
            <div class="grid gap-4 md:grid-cols-3">
              <label class="label cursor-pointer justify-start gap-3">
                <input v-model="pushSettings.adminSendOrderPaidEmail" type="checkbox" class="checkbox checkbox-primary checkbox-sm" />
                <span class="label-text font-medium">Kirim saat Pembayaran Berhasil</span>
              </label>
              <label class="label cursor-pointer justify-start gap-3">
                <input v-model="pushSettings.adminSendDeliverySuccessEmail" type="checkbox" class="checkbox checkbox-primary checkbox-sm" />
                <span class="label-text font-medium">Kirim saat Pengiriman Berhasil</span>
              </label>
              <label class="label cursor-pointer justify-start gap-3">
                <input v-model="pushSettings.adminSendDeliveryFailedEmail" type="checkbox" class="checkbox checkbox-primary checkbox-sm" />
                <span class="label-text font-medium">Kirim saat Pengiriman Gagal</span>
              </label>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <AppButton size="sm" variant="primary" :loading="savingPushSettings" @click="handleSavePushSettings">Simpan Pengaturan Notifikasi</AppButton>
            <span v-if="pushSettingsMessage" class="text-sm" :class="pushSettingsError ? 'text-error' : 'text-success'">
              {{ pushSettingsMessage }}
            </span>
          </div>
        </div>
      </section>

      <!-- 2. 邮局列表 -->
      <section class="card bg-base-100 shadow-sm">
        <div class="card-body space-y-4">
          <div class="flex items-center justify-between gap-4">
            <div>
              <h2 class="text-xl font-semibold">Daftar Kantor Pos</h2>
              <p class="text-sm text-base-content/70">Dapat menambahkan beberapa konfigurasi kantor pos, pilih salah satu untuk mengirim email.</p>
            </div>
            <AppButton size="sm" variant="primary" @click="openCreateDialog">Tambah Kantor Pos</AppButton>
          </div>

          <div v-if="!mailboxList.length" class="text-center py-8 text-base-content/50">
            Belum ada konfigurasi kantor pos, klik tombol "Tambah Kantor Pos" di atas untuk menambahkan
          </div>

          <div class="overflow-x-auto" v-else>
            <table class="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nama</th>
                  <th>Tipe</th>
                  <th>Email Pengirim</th>
                  <th>Penyedia/Alamat</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in mailboxList" :key="item.id">
                  <td class="font-mono text-sm">{{ item.id }}</td>
                  <td>{{ item.name || '-' }}</td>
                  <td>
                    <StatusTag variant="outline">{{ getChannelLabel(item.provider) }}</StatusTag>
                  </td>
                  <td>{{ item.fromEmail || '-' }}</td>
                  <td>
                    <span v-if="item.provider === 'API'">{{ (item as any).apiProvider || '-' }}</span>
                    <span v-else-if="item.provider === 'SMTP'">{{ (item as any).smtpHost || '-' }}</span>
                    <span v-else>{{ (item as any).cloudflareBindingName || '-' }}</span>
                  </td>
                  <td>
                    <StatusTag :type="item.isEnabled ? 'success' : 'default'">
                      {{ item.isEnabled ? 'Aktif' : 'Nonaktif' }}
                    </StatusTag>
                  </td>
                  <td>
                    <div class="flex items-center gap-2">
                      <AppButton size="xs" variant="outline" @click="openEditDialog(item)">Edit</AppButton>
                      <AppButton size="xs" variant="outline" @click="openTestModal(item)">Uji Coba</AppButton>
                      <AppButton size="xs" :variant="item.isEnabled ? 'default' : 'primary'" :disabled="item.isEnabled" @click="handleActivate(item)">{{ item.isEnabled ? 'Aktif Saat Ini' : 'Aktifkan' }}</AppButton>
                      <AppButton size="xs" variant="danger" :disabled="item.isEnabled" @click="handleDelete(item)">Hapus</AppButton>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </section>

    <!-- ==================== 新增/编辑邮局弹窗 ==================== -->
    <dialog class="modal" :class="{ 'modal-open': showConfigDialog }">
      <div class="modal-box w-11/12 max-w-3xl">
        <h3 class="font-bold text-lg mb-4">{{ editingId ? 'Edit Kantor Pos' : 'Tambah Kantor Pos' }}</h3>

        <div class="space-y-4">
          <!-- 名称 -->
          <label class="flex flex-col gap-1.5">
            <span class="label-text font-medium">Nama Kantor Pos (opsional, kosongkan untuk auto)</span>
            <input v-model="configForm.name" class="input input-bordered w-full" placeholder="Contoh: Akun Utama Resend" />
          </label>

          <!-- 类型选择 -->
          <label class="flex flex-col gap-1.5 max-w-xs">
            <span class="label-text font-medium">Tipe Email</span>
            <select v-model="configForm.provider" class="select select-bordered w-full">
              <option value="API">API</option>
              <option value="SMTP">SMTP</option>
              <option value="CLOUDFLARE">Cloudflare</option>
            </select>
          </label>

          <div class="divider my-0"></div>

          <!-- API Form -->
          <div v-if="configForm.provider === 'API'" class="grid gap-4 md:grid-cols-2">
            <label class="flex flex-col gap-1.5">
              <span class="label-text font-medium">Penyedia API</span>
              <select v-model="configForm.apiProvider" class="select select-bordered w-full">
                <option value="BREVO">Brevo</option>
                <option value="RESEND">Resend</option>
              </select>
            </label>
            <label class="flex flex-col gap-1.5">
              <span class="label-text font-medium">Email Pengirim</span>
              <input v-model="configForm.fromEmail" class="input input-bordered w-full" placeholder="admin@example.com" />
            </label>
            <label class="flex flex-col gap-1.5">
              <span class="label-text font-medium">Nama Pengirim</span>
              <input v-model="configForm.fromName" class="input input-bordered w-full" />
            </label>
            <label class="flex flex-col gap-1.5">
              <span class="label-text font-medium">Email Balasan</span>
              <input v-model="configForm.replyTo" class="input input-bordered w-full" />
            </label>
            <label class="flex flex-col gap-1.5">
              <span class="label-text font-medium">Alamat API</span>
              <input v-model="configForm.apiBaseUrl" class="input input-bordered w-full" :placeholder="configForm.apiProvider === 'BREVO' ? 'https://api.brevo.com/v3/smtp/email' : 'https://api.resend.com'" />
            </label>
            <label class="flex flex-col gap-1.5">
              <span class="label-text font-medium">API Key</span>
              <SecretInput v-model="configForm.apiKey" :placeholder="configForm.apiProvider === 'RESEND' ? 're_xxxxxxxxx' : ''" />
            </label>
            <label class="flex flex-col gap-1.5">
              <span class="label-text font-medium">Batas Waktu(ms)</span>
              <input v-model.number="configForm.timeoutMs" type="number" class="input input-bordered w-full" />
            </label>
          </div>

          <!-- SMTP Form -->
          <div v-if="configForm.provider === 'SMTP'" class="space-y-4">
            <div class="grid gap-4 md:grid-cols-2">
              <label class="flex flex-col gap-1.5">
                <span class="label-text font-medium">Email Pengirim</span>
                <input v-model="configForm.fromEmail" class="input input-bordered w-full" />
              </label>
              <label class="flex flex-col gap-1.5">
                <span class="label-text font-medium">Nama Pengirim</span>
                <input v-model="configForm.fromName" class="input input-bordered w-full" />
              </label>
              <label class="flex flex-col gap-1.5">
                <span class="label-text font-medium">Email Balasan</span>
                <input v-model="configForm.replyTo" class="input input-bordered w-full" />
              </label>
              <label class="flex flex-col gap-1.5">
                <span class="label-text font-medium">SMTP Host</span>
                <input v-model="configForm.smtpHost" class="input input-bordered w-full" placeholder="smtp.example.com" />
              </label>
              <label class="flex flex-col gap-1.5">
                <span class="label-text font-medium">SMTP Port</span>
                <input v-model.number="configForm.smtpPort" type="number" class="input input-bordered w-full" />
              </label>
              <label class="flex flex-col gap-1.5">
                <span class="label-text font-medium">Nama Pengguna SMTP</span>
                <input v-model="configForm.smtpUsername" class="input input-bordered w-full" />
              </label>
              <label class="flex flex-col gap-1.5">
                <span class="label-text font-medium">Kata Sandi SMTP</span>
                <SecretInput v-model="configForm.smtpPassword" />
              </label><label class="flex flex-col gap-1.5">
                <span class="label-text font-medium">Metode Autentikasi</span>
                <select v-model="configForm.smtpAuthType" class="select select-bordered w-full">
                  <option value="plain">PLAIN</option>
                  <option value="login">LOGIN</option>
                  <option value="cram-md5">CRAM-MD5</option>
                </select>
              </label>
            </div>
            <label class="label cursor-pointer justify-start gap-3 w-fit">
              <input v-model="configForm.smtpSecure" type="checkbox" class="checkbox checkbox-primary" />
              <span class="label-text font-medium">Gunakan SMTPS / SSL</span>
            </label>
          </div>

          <!-- Cloudflare Form -->
          <div v-if="configForm.provider === 'CLOUDFLARE'" class="space-y-4">
            <div class="grid gap-4 md:grid-cols-2">
              <label class="flex flex-col gap-1.5">
                <span class="label-text font-medium">Email Pengirim</span>
                <input v-model="configForm.fromEmail" class="input input-bordered w-full" placeholder="sender@your-domain.com" />
              </label>
              <label class="flex flex-col gap-1.5">
                <span class="label-text font-medium">Nama Pengirim</span>
                <input v-model="configForm.fromName" class="input input-bordered w-full" />
              </label>
              <label class="flex flex-col gap-1.5">
                <span class="label-text font-medium">Email Balasan</span>
                <input v-model="configForm.replyTo" class="input input-bordered w-full" />
              </label>
              <label class="flex flex-col gap-1.5">
                <span class="label-text font-medium">Nama Binding</span>
                <input v-model="configForm.cloudflareBindingName" class="input input-bordered w-full" placeholder="SEB" />
              </label>
              <label class="flex flex-col gap-1.5">
                <span class="label-text font-medium">Email Tujuan</span>
                <input v-model="configForm.cloudflareDestinationAddress" class="input input-bordered w-full" placeholder="you@example.com" />
              </label>
            </div>
            <label class="flex flex-col gap-1.5">
              <span class="label-text font-medium">Daftar Email Tujuan yang Diizinkan</span>
              <textarea v-model="configForm.cloudflareAllowedText" class="textarea textarea-bordered w-full" rows="3" placeholder="Satu email per baris"></textarea>
            </label>
          </div>

          <div v-if="configDialogMessage" class="text-sm mt-2" :class="configDialogError ? 'text-error' : 'text-success'">
            {{ configDialogMessage }}
          </div>
        </div>

        <div class="modal-action">
          <AppButton variant="ghost" @click="closeConfigDialog">Batal</AppButton>
          <AppButton variant="primary" :loading="savingConfig" @click="handleSaveConfig">{{ editingId ? 'Perbarui' : 'Buat' }}</AppButton>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop">
        <button @click="closeConfigDialog">Tutup</button>
      </form>
    </dialog>

    <!-- ==================== 测试发送弹窗 ==================== -->
    <dialog class="modal" :class="{ 'modal-open': showTestModal }">
      <div class="modal-box">
        <h3 class="font-bold text-lg">Uji Kirim — {{ testingMailboxName }}</h3>
        <div class="py-4 space-y-4">
          <label class="flex flex-col gap-1.5">
            <span class="label-text font-medium">Email Penerima Uji</span>
            <input v-model="testToEmail" class="input input-bordered w-full" placeholder="receiver@example.com" />
          </label>
          <label class="flex flex-col gap-1.5">
            <span class="label-text font-medium">Isi Uji</span>
            <textarea v-model="testContent" class="textarea textarea-bordered w-full" rows="5" placeholder="Ini adalah email uji coba."></textarea>
          </label>
          <div v-if="testModalMessage" class="text-sm mt-2" :class="testModalError ? 'text-error' : 'text-success'">
            {{ testModalMessage }}
          </div>
        </div>
        <div class="modal-action">
          <AppButton variant="ghost" @click="closeTestModal">Tutup</AppButton>
          <AppButton variant="primary" :loading="isTesting" @click="handleSendTest">Kirim</AppButton>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop">
        <button @click="closeTestModal">Tutup</button>
      </form>
    </dialog>

    <!-- ==================== 删除确认弹窗 ==================== -->
    <dialog class="modal" :class="{ 'modal-open': showDeleteConfirm }">
      <div class="modal-box">
        <h3 class="font-bold text-lg">Konfirmasi Hapus</h3>
        <p class="py-4">Yakin ingin menghapus konfigurasi kantor pos <strong>{{ deletingMailboxName }}</strong>? Tindakan ini tidak dapat dipulihkan.</p>
        <div v-if="deleteMessage" class="text-sm text-error mb-2">{{ deleteMessage }}</div>
        <div class="modal-action">
          <AppButton variant="ghost" @click="closeDeleteConfirm">Batal</AppButton>
          <AppButton variant="danger" :loading="deleting" @click="confirmDelete">Ya, Hapus</AppButton>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop">
        <button @click="closeDeleteConfirm">Tutup</button>
      </form>
    </dialog>

    <!-- ==================== 清除日志确认弹窗 ==================== -->
    <dialog class="modal" :class="{ 'modal-open': showClearConfirm }">
      <div class="modal-box">
        <h3 class="font-bold text-lg">Konfirmasi Hapus</h3>
        <p class="py-4">Yakin ingin menghapus semua log email? Tindakan ini tidak dapat dipulihkan.</p>
        <div class="modal-action">
          <AppButton size="sm" variant="ghost" @click="showClearConfirm = false">Batal</AppButton>
          <AppButton size="sm" variant="danger" :loading="clearingLogs" @click="handleClearLogs">Ya, Hapus</AppButton>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop"><button @click="showClearConfirm = false">Tutup</button></form>
    </dialog>

    <!-- ==================== 日志 ==================== -->
    <section v-if="activeTab === 'list'" class="card bg-base-100 shadow-sm">
      <div class="card-body space-y-4">
        <div class="flex items-center justify-between">
          <span class="text-sm text-base-content/60">Total {{ logList.length }} record</span>
          <AppButton size="sm" variant="danger" :disabled="!logList.length" @click="showClearConfirm = true">Hapus Log</AppButton>
        </div>
        <DataTable
          :columns="logColumns"
          :rows="paginatedLogs"
          :total="logList.length"
          :page="currentLogPage"
          :page-size="LOG_PAGE_SIZE"
          @update:page="currentLogPage = $event"
        >
          <template #index="{ row }">
            {{ logList.indexOf(row) + 1 }}
          </template>
          <template #createdAt="{ value }">
            <span class="whitespace-nowrap">{{ formatDate(value) }}</span>
          </template>
          <template #provider="{ value }">
            <span class="whitespace-nowrap">{{ getChannelLabel(value) }}</span>
          </template>
          <template #configName="{ row }">
            <span class="whitespace-nowrap">{{ configs.find(c => c.provider === row.provider)?.name || '-' }}</span>
          </template>
          <template #scene="{ value }">
            <span class="whitespace-nowrap">{{ getSceneLabel(value) }}</span>
          </template>
          <template #status="{ value }">
            <StatusTag class="whitespace-nowrap" :type="value === 'SUCCESS' ? 'success' : 'danger'">
              {{ value === 'SUCCESS' ? 'Berhasil' : 'Gagal' }}
            </StatusTag>
          </template>
          <template #toEmail="{ value }">
            <span class="whitespace-nowrap">{{ value }}</span>
          </template>
          <template #subject="{ value }">
            <span class="max-w-xs truncate" :title="value">{{ value }}</span>
          </template>
          <template #triggeredBy="{ value }">
            <span class="whitespace-nowrap">{{ value || '-' }}</span>
          </template>
          <template #note="{ row }">
            <span class="max-w-xs truncate" :title="row.error || row.messageId || ''">{{ row.error || row.messageId || '-' }}</span>
          </template>
        </DataTable>
      </div>
    </section>

    <!-- ==================== 模板 ==================== -->
    <section v-if="activeTab === 'template'" class="space-y-4">
      <div class="card bg-base-100 shadow-sm">
        <div class="card-body space-y-4 p-4 md:p-6">
          <div class="flex items-center justify-between gap-4">
            <div>
              <h2 class="text-xl font-semibold">Konfigurasi Template Email</h2>
              <p class="text-sm text-base-content/70">Pilih skenario berbeda untuk diedit</p>
            </div>
          </div>

          <label class="flex flex-col gap-1.5 max-w-xs">
            <span class="label-text font-medium">Pilih Skenario Template</span>
            <select v-model="activeTemplateScene" class="select select-bordered w-full">
              <option v-for="t in templateList" :key="t.scene" :value="t.scene">
                {{ getSceneLabel(t.scene) }}
              </option>
            </select>
          </label>

          <div class="divider my-0"></div>

          <div v-if="activeTemplate" class="space-y-4">
            <div class="grid gap-4 md:grid-cols-2">
              <label class="flex flex-col gap-1.5">
                <span class="label-text font-medium">Nama Template</span>
                <input v-model="activeTemplate.name" class="input input-bordered w-full" />
              </label>
              <label class="flex flex-col gap-1.5">
                <span class="label-text font-medium">Subjek Email</span>
                <input v-model="activeTemplate.subject" class="input input-bordered w-full" />
              </label>
            </div>

            <label class="flex flex-col gap-1.5">
              <span class="label-text font-medium">Isi Email</span>
              <textarea v-model="activeTemplate.content" class="textarea textarea-bordered w-full font-mono text-sm leading-tight" rows="8"></textarea>
            </label>

            <!-- 可用变量提示 -->
            <div class="border border-base-300 rounded-lg p-4 bg-base-200/50">
              <div class="flex flex-col gap-3">
                <div class="text-sm font-medium text-base-content/70">Variabel Tersedia:</div>
                <div class="flex flex-wrap gap-2">
                  <code v-for="variable in getTemplateVariables(activeTemplate.scene)" :key="variable.name" class="px-3 py-1.5 bg-base-100 border border-base-300 rounded text-sm font-mono" :title="variable.description">
                    <span v-text="'{{' + variable.name + '}}'"></span>
                    <span class="text-xs text-base-content/60 ml-2">{{ variable.description }}</span>
                  </code>
                </div>
              </div>
            </div>

            <div class="flex items-center gap-3">
              <AppButton variant="primary" :loading="savingTemplate === activeTemplate.scene" @click="handleSaveTemplate(activeTemplate.scene)">Simpan Template</AppButton>
              <AppButton variant="outline" :loading="resettingTemplate === activeTemplate.scene" @click="handleResetTemplate(activeTemplate.scene)">Pulihkan Default</AppButton>
              <span v-if="templateMessages[activeTemplate.scene]" class="text-sm" :class="templateErrors[activeTemplate.scene] ? 'text-error' : 'text-success'">
                {{ templateMessages[activeTemplate.scene] }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  </section>
  <ConfirmDialog ref="confirmRef" />
</template>

<script setup lang="ts">
import AppButton from "../../../components/AppButton.vue";
import SecretInput from "../../../components/SecretInput.vue";
import StatusTag from "../../../components/StatusTag.vue";
import ConfirmDialog from "../../../components/ConfirmDialog.vue";
import DataTable from "../../../components/DataTable.vue";
import { normalizeTelefuncError } from "../../../lib/app-error";
import { reactive, ref, computed, watch, useTemplateRef, inject } from "vue";
import { SITE_TIMEZONE_KEY } from "../../../lib/utils/time";
import { useData } from "vike-vue/useData";
import { onSaveEmailConfig, onDeleteEmailConfig, onSaveEmailPushSettings, onActivateEmailProvider, onClearEmailLogs } from "./saveEmailConfig.telefunc";
import { onSaveEmailTemplate, onResetEmailTemplate } from "./saveEmailTemplate.telefunc";
import { onSendTestEmail } from "./sendTestEmail.telefunc";
import type { Data } from "./+data";
import { EMAIL_TEMPLATE_VARIABLES, type EmailScene } from "../../../modules/email/types";

type MailboxItem = {
  id?: number;
  name?: string;
  provider: "API" | "SMTP" | "CLOUDFLARE";
  isEnabled: boolean;
  fromEmail: string;
  fromName?: string;
  replyTo?: string;
  // API fields
  apiProvider?: string;
  apiBaseUrl?: string;
  apiKey?: string;
  timeoutMs?: number;
  // SMTP fields
  smtpHost?: string;
  smtpPort?: number;
  smtpSecure?: boolean;
  smtpUsername?: string;
  smtpPassword?: string;
  // Cloudflare fields
  cloudflareBindingName?: string;
  cloudflareDestinationAddress?: string;
  cloudflareAllowedDestinationAddresses?: string[];
  // push flags
  customerSendOrderPaidEmail: boolean;
  customerSendDeliverySuccessEmail: boolean;
  customerSendDeliveryFailedEmail: boolean;
  adminSendOrderPaidEmail: boolean;
  adminSendDeliverySuccessEmail: boolean;
  adminSendDeliveryFailedEmail: boolean;
};

const { configs, templates, logs: initialLogs, metrics, pushSettings: initialPushSettings } = useData<Data>();

const activeTab = ref<"stats" | "config" | "list" | "template">("stats");
const confirmRef = useTemplateRef<InstanceType<typeof ConfirmDialog>>("confirmRef");

// ===================== Email logs =====================
const logList = reactive([...initialLogs]);
const currentLogPage = ref(1);
const LOG_PAGE_SIZE = 20;

const paginatedLogs = computed(() => {
  const start = (currentLogPage.value - 1) * LOG_PAGE_SIZE;
  const end = start + LOG_PAGE_SIZE;
  return logList.slice(start, end);
});

const logColumns = [
  { key: "index", label: "#" },
  { key: "createdAt", label: "Waktu" },
  { key: "provider", label: "Kategori" },
  { key: "configName", label: "Nama Email" },
  { key: "scene", label: "Skenario" },
  { key: "status", label: "Status" },
  { key: "toEmail", label: "Penerima" },
  { key: "subject", label: "Subjek" },
  { key: "triggeredBy", label: "Sumber" },
  { key: "note", label: "Catatan" },
];

const mailboxList = reactive<MailboxItem[]>(
  Array.isArray(configs) ? configs.map((c: any) => ({ ...c })) : []
);

// ===================== Push settings =====================
const pushSettings = reactive({
  customerSendOrderPaidEmail: (initialPushSettings as any)?.customerSendOrderPaidEmail ?? false,
  customerSendDeliverySuccessEmail: (initialPushSettings as any)?.customerSendDeliverySuccessEmail ?? false,
  customerSendDeliveryFailedEmail: (initialPushSettings as any)?.customerSendDeliveryFailedEmail ?? false,
  adminSendOrderPaidEmail: (initialPushSettings as any)?.adminSendOrderPaidEmail ?? false,
  adminSendDeliverySuccessEmail: (initialPushSettings as any)?.adminSendDeliverySuccessEmail ?? false,
  adminSendDeliveryFailedEmail: (initialPushSettings as any)?.adminSendDeliveryFailedEmail ?? false,
});

const savingPushSettings = ref(false);
const pushSettingsMessage = ref("");
const pushSettingsError = ref(false);

// ===================== Template =====================
const templateList = reactive(templates.map((item: any) => ({ ...item })));
const activeTemplateScene = ref<"TEST" | "ORDER_PAID" | "DELIVERY_SUCCESS" | "DELIVERY_FAILED">(templateList[0]?.scene || "TEST");
const activeTemplate = computed(() => {
  return templateList.find((t: any) => t.scene === activeTemplateScene.value) || templateList[0];
});
const savingTemplate = ref<"TEST" | "ORDER_PAID" | "DELIVERY_SUCCESS" | "DELIVERY_FAILED" | "">("");
const resettingTemplate = ref<"TEST" | "ORDER_PAID" | "DELIVERY_SUCCESS" | "DELIVERY_FAILED" | "">("");
const templateMessages = reactive<Record<string, string>>({ TEST: "", ORDER_PAID: "", DELIVERY_SUCCESS: "", DELIVERY_FAILED: "", });
const templateErrors = reactive<Record<string, boolean>>({ TEST: false, ORDER_PAID: false, DELIVERY_SUCCESS: false, DELIVERY_FAILED: false });

// ===================== Config dialog =====================
const showConfigDialog = ref(false);
const editingId = ref<number | null>(null);
const savingConfig = ref(false);
const configDialogMessage = ref("");
const configDialogError = ref(false);

interface ConfigFormState {
  name: string;
  provider: "API" | "SMTP" | "CLOUDFLARE";
  fromEmail: string;
  fromName: string;
  replyTo: string;
  // API
  apiProvider: string;
  apiBaseUrl: string;
  apiKey: string;
  timeoutMs: number;
  // SMTP
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUsername: string;
  smtpPassword: string;
  smtpAuthType: "plain" | "login" | "cram-md5";
  // Cloudflare
  cloudflareBindingName: string;
  cloudflareDestinationAddress: string;
  cloudflareAllowedText: string;
}

function createEmptyForm(): ConfigFormState {
  return {
    name: "",
    provider: "API",
    fromEmail: "",
    fromName: "",
    replyTo: "",
    apiProvider: "BREVO",
    apiBaseUrl: "https://api.brevo.com/v3/smtp/email",
    apiKey: "",
    timeoutMs: 10000,
    smtpHost: "",
    smtpPort: 587,
    smtpSecure: false,
    smtpUsername: "",
    smtpPassword: "",
    smtpAuthType: "plain" as "plain" | "login" | "cram-md5",
    cloudflareBindingName: "",
    cloudflareDestinationAddress: "",
    cloudflareAllowedText: "",
  };
}

const configForm = reactive<ConfigFormState>(createEmptyForm());

// API 服务商默认地址映射
const API_PROVIDER_URLS: Record<string, string> = {
  BREVO: "https://api.brevo.com/v3/smtp/email",
  RESEND: "https://api.resend.com",
};

// 切换 API 服务商时自动填充默认地址
watch(
  () => configForm.apiProvider,
  (provider) => {
    const defaultUrl = API_PROVIDER_URLS[provider];
    if (defaultUrl && (!configForm.apiBaseUrl || Object.values(API_PROVIDER_URLS).includes(configForm.apiBaseUrl))) {
      configForm.apiBaseUrl = defaultUrl;
    }
  },
);

function openCreateDialog() {
  editingId.value = null;
  Object.assign(configForm, createEmptyForm());
  configDialogMessage.value = "";
  configDialogError.value = false;
  showConfigDialog.value = true;
}

function openEditDialog(item: MailboxItem) {
  editingId.value = item.id ?? null;
  Object.assign(configForm, {
    name: item.name || "",
    provider: item.provider,
    fromEmail: item.fromEmail || "",
    fromName: item.fromName || "",
    replyTo: item.replyTo || "",
    apiProvider: (item as any).apiProvider || "BREVO",
    apiBaseUrl: (item as any).apiBaseUrl || "",
    apiKey: (item as any).apiKey || "",
    timeoutMs: (item as any).timeoutMs || 10000,
    smtpHost: (item as any).smtpHost || "",
    smtpPort: (item as any).smtpPort || 587,
    smtpSecure: (item as any).smtpSecure || false,
    smtpUsername: (item as any).smtpUsername || "",
    smtpPassword: (item as any).smtpPassword || "",
    smtpAuthType: (item as any).smtpAuthType || "plain",
    cloudflareBindingName: (item as any).cloudflareBindingName || "",
    cloudflareDestinationAddress: (item as any).cloudflareDestinationAddress || "",
    cloudflareAllowedText: Array.isArray((item as any).cloudflareAllowedDestinationAddresses)
      ? (item as any).cloudflareAllowedDestinationAddresses.join("\n")
      : "",
  });
  configDialogMessage.value = "";
  configDialogError.value = false;
  showConfigDialog.value = true;
}

function closeConfigDialog() {
  showConfigDialog.value = false;
}

// ===================== Test modal =====================
const showTestModal = ref(false);
const testingMailboxId = ref<number | null>(null);
const testingMailboxName = ref("");
const testToEmail = ref("");
const testContent = ref("Halo! API berhasil dijalankan\n\nIni adalah email uji coba.");
const isTesting = ref(false);
const testModalMessage = ref("");
const testModalError = ref(false);

function openTestModal(item: MailboxItem) {
  testingMailboxId.value = item.id ?? null;
  testingMailboxName.value = item.name || getChannelLabel(item.provider);
  testModalMessage.value = "";
  testModalError.value = false;
  showTestModal.value = true;
}

function closeTestModal() {
  showTestModal.value = false;
}

// ===================== Delete confirm =====================
const showDeleteConfirm = ref(false);
const deletingId = ref<number | null>(null);
const deletingMailboxName = ref("");
const deleting = ref(false);
const deleteMessage = ref("");

function handleDelete(item: MailboxItem) {
  if (item.isEnabled) return;
  deletingId.value = item.id ?? null;
  deletingMailboxName.value = item.name || getChannelLabel(item.provider);
  deleteMessage.value = "";
  showDeleteConfirm.value = true;
}

function closeDeleteConfirm() {
  showDeleteConfirm.value = false;
}

// ===================== Clear logs =====================
const showClearConfirm = ref(false);
const clearingLogs = ref(false);

async function handleClearLogs() {
  clearingLogs.value = true;
  try {
    await onClearEmailLogs();
    logList.splice(0);
    showClearConfirm.value = false;
  } catch (error) {
    await confirmRef.value?.alert({ title: "Kesalahan", message: normalizeTelefuncError(error, "Gagal menghapus") });
  } finally {
    clearingLogs.value = false;
  }
}

// ===================== Helpers =====================
const emailTimezone = inject(SITE_TIMEZONE_KEY, "Asia/Shanghai");

function formatDate(value: string) {
  return new Date(value).toLocaleString("zh-CN", { timeZone: emailTimezone });
}

function getSceneLabel(scene: string) {
  return ({ TEST: "Email Uji", ORDER_PAID: "Pembayaran Berhasil", DELIVERY_SUCCESS: "Pengiriman Berhasil", DELIVERY_FAILED: "Pengiriman Gagal" } as Record<string, string>)[scene] || scene;
}

function getTemplateVariables(scene: EmailScene) {
  return EMAIL_TEMPLATE_VARIABLES[scene] || [];
}

function getChannelLabel(provider: string) {
  return ({ API: "API", SMTP: "SMTP", CLOUDFLARE: "CloudFlare" } as Record<string, string>)[provider] || provider;
}

// ===================== Actions =====================
async function handleSavePushSettings() {
  savingPushSettings.value = true;
  pushSettingsMessage.value = "";
  pushSettingsError.value = false;
  try {
    await onSaveEmailPushSettings({ ...pushSettings });
    pushSettingsMessage.value = "Pengaturan notifikasi berhasil disimpan";
  } catch (error) {
    pushSettingsError.value = true;
    pushSettingsMessage.value = normalizeTelefuncError(error, "Gagal menyimpan");
  } finally {
    savingPushSettings.value = false;
  }
}

async function handleSaveConfig() {
  savingConfig.value = true;
  configDialogMessage.value = "";
  configDialogError.value = false;

  try {
    const payload: Record<string, unknown> = {
      provider: configForm.provider,
      name: configForm.name,
      fromEmail: configForm.fromEmail,
      fromName: configForm.fromName,
      replyTo: configForm.replyTo,
      // always carry current push settings
      customerSendOrderPaidEmail: pushSettings.customerSendOrderPaidEmail,
      customerSendDeliverySuccessEmail: pushSettings.customerSendDeliverySuccessEmail,
      customerSendDeliveryFailedEmail: pushSettings.customerSendDeliveryFailedEmail,
      adminSendOrderPaidEmail: pushSettings.adminSendOrderPaidEmail,
      adminSendDeliverySuccessEmail: pushSettings.adminSendDeliverySuccessEmail,
      adminSendDeliveryFailedEmail: pushSettings.adminSendDeliveryFailedEmail,
    };

    if (editingId.value) {
      payload.id = editingId.value;
    }

    if (configForm.provider === "API") {
      payload.apiProvider = configForm.apiProvider;
      payload.apiBaseUrl = configForm.apiBaseUrl;
      payload.apiKey = configForm.apiKey;
      payload.timeoutMs = configForm.timeoutMs;
    } else if (configForm.provider === "SMTP") {
      payload.smtpHost = configForm.smtpHost;
      payload.smtpPort = configForm.smtpPort;
      payload.smtpSecure = configForm.smtpSecure;
      payload.smtpUsername = configForm.smtpUsername;
      payload.smtpPassword = configForm.smtpPassword;
      payload.smtpAuthType = configForm.smtpAuthType;
    } else {
      payload.cloudflareBindingName = configForm.cloudflareBindingName;
      payload.cloudflareDestinationAddress = configForm.cloudflareDestinationAddress;
      payload.cloudflareAllowedDestinationAddresses = configForm.cloudflareAllowedText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
    }

    const result = await onSaveEmailConfig(payload) as any;

    if (editingId.value) {
      // Update existing entry in list
      const idx = mailboxList.findIndex((m) => m.id === editingId.value);
      if (idx >= 0) {
        Object.assign(mailboxList[idx], result);
      }
    } else {
      // Add to list
      mailboxList.push({ ...result });
    }

    configDialogMessage.value = editingId.value ? "Berhasil diperbarui" : "Berhasil dibuat";
    // Close dialog after short delay on success
    setTimeout(() => {
      showConfigDialog.value = false;
    }, 600);
  } catch (error) {
    configDialogError.value = true;
    configDialogMessage.value = normalizeTelefuncError(error, "Gagal menyimpan");
  } finally {
    savingConfig.value = false;
  }
}

async function handleActivate(item: MailboxItem) {
  if (!item.id || item.isEnabled) return;
  try {
    await onActivateEmailProvider(item.id);
    // Update all items in the list
    for (const m of mailboxList) {
      m.isEnabled = m.id === item.id;
    }
  } catch (error) {
    await confirmRef.value?.alert({ title: "Kesalahan", message: normalizeTelefuncError(error, "Gagal mengaktifkan") });
  }
}

async function confirmDelete() {
  if (!deletingId.value) return;
  deleting.value = true;
  deleteMessage.value = "";
  try {
    await onDeleteEmailConfig(deletingId.value);
    const idx = mailboxList.findIndex((m) => m.id === deletingId.value);
    if (idx >= 0) {
      mailboxList.splice(idx, 1);
    }
    showDeleteConfirm.value = false;
  } catch (error) {
    deleteMessage.value = normalizeTelefuncError(error, "Gagal menghapus");
  } finally {
    deleting.value = false;
  }
}

async function handleSendTest() {
  if (!testingMailboxId.value) return;
  isTesting.value = true;
  testModalMessage.value = "";
  testModalError.value = false;

  try {
    await onSendTestEmail({
      toEmail: testToEmail.value,
      customContent: testContent.value,
      configId: testingMailboxId.value,
    });
    testModalMessage.value = "Email uji coba berhasil dikirim";
  } catch (error) {
    testModalError.value = true;
    testModalMessage.value = normalizeTelefuncError(error, "Gagal mengirim uji coba");
  } finally {
    isTesting.value = false;
  }
}

async function handleSaveTemplate(scene: "TEST" | "ORDER_PAID" | "DELIVERY_SUCCESS" | "DELIVERY_FAILED") {
  savingTemplate.value = scene;
  templateMessages[scene] = "";
  templateErrors[scene] = false;

  try {
    const target = templateList.find((item: any) => item.scene === scene);
    if (!target) return;
    const result = await onSaveEmailTemplate({ ...target });
    Object.assign(target, result);
    templateMessages[scene] = "Berhasil disimpan";
  } catch (error) {
    templateErrors[scene] = true;
    templateMessages[scene] = normalizeTelefuncError(error, "Gagal menyimpan");
  } finally {
    savingTemplate.value = "";
  }
}

async function handleResetTemplate(scene: EmailScene) {
  const confirmed = await confirmRef.value?.confirm({
    title: "Pulihkan Template Default",
    message: "Yakin ingin memulihkan ke template default?\n\nKonten kustom saat ini akan ditimpa, langsung berlaku.",
    confirmText: "Ya, Pulihkan",
    cancelText: "Batal",
    danger: true,
  });

  if (!confirmed) return;

  resettingTemplate.value = scene;
  templateMessages[scene] = "";
  templateErrors[scene] = false;

  try {
    const result = await onResetEmailTemplate(scene);
    const target = templateList.find((item: any) => item.scene === scene);
    if (target) {
      Object.assign(target, result);
    }
    templateMessages[scene] = "Template dipulihkan (tersimpan)";
    // 3秒后清空消息
    setTimeout(() => {
      templateMessages[scene] = "";
    }, 3000);
  } catch (error) {
    templateErrors[scene] = true;
    templateMessages[scene] = normalizeTelefuncError(error, "Gagal memulihkan");
  } finally {
    resettingTemplate.value = "";
  }
}
</script>

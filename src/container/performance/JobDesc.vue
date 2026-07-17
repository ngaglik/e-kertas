<template>
    <div>
        <h3>Uraian tugas</h3>

        <n-space vertical>
            <n-space align="center" justify="space-between">
                <n-space align="center">
                    <!-- <n-button type="primary" @click="openAddModal"
                        >Tambah Kegiatan</n-button
                    > -->

                    <n-form inline :model="filter" :show-feedback="false">
                        <n-form-item label="Program Kerja">
                            <n-select
                                v-model:value="filter.programId"
                                :options="programOptions"
                                :loading="programLoading"
                                filterable
                                clearable
                                style="width: 280px"
                                placeholder="Semua program..."
                            />
                        </n-form-item>
                        <n-form-item>
                            <n-button @click="reload" :loading="loading"
                                >Tampilkan</n-button
                            >
                        </n-form-item>
                    </n-form>
                </n-space>
            </n-space>
            <n-config-provider :theme-overrides="themeOverrides">
                <n-data-table
                    :columns="columns"
                    :data="tableData"
                    :loading="loading"
                    :scroll-x="1200"
                    :max-height="650"
                    :row-key="(row: any) => row.id"
                    v-model:expanded-row-keys="expandedRowKeys"
                    class="activity-table"
                />
            </n-config-provider>
        </n-space>

        <n-modal
            v-model:show="isModalOpen"
            :title="isEditMode ? 'Edit Uraian Tugas' : 'Tambah Uraian Tugas'"
            preset="dialog"
            :style="{ width: '640px' }"
        >
            <n-form :model="formData" label-width="160">
                <n-form-item label="Program Kerja" :required="true">
                    <n-select
                        v-model:value="formData.program_id"
                        :options="programOptions"
                        :loading="programLoading"
                        filterable
                        placeholder="Pilih Jabatan"
                    />
                </n-form-item>
                <n-form-item label="Nama Uraian Tugas" :required="true">
                    <n-input
                        v-model:value="formData.name"
                        placeholder="Nama Uraian Tugas"
                    />
                </n-form-item>
                <n-form-item label="Deskripsi">
                    <n-input
                        v-model:value="formData.description"
                        type="textarea"
                        :autosize="{ minRows: 2, maxRows: 5 }"
                        placeholder="Deskripsi Uraian Tugas"
                    />
                </n-form-item>
                <n-grid :cols="2" :x-gap="16">
                    <n-form-item-gi label="Target">
                        <n-input-number
                            v-model:value="formData.target"
                            :min="0"
                            clearable
                            placeholder="Target"
                            style="width: 100%"
                        />
                    </n-form-item-gi>
                    <n-form-item-gi label="Satuan">
                        <n-input
                            v-model:value="formData.satuan"
                            placeholder="Satuan (mis: kali, dokumen)"
                        />
                    </n-form-item-gi>
                </n-grid>
                <n-grid :cols="2" :x-gap="16">
                    <n-form-item-gi label="Tanggal Mulai">
                        <input
                            type="date"
                            v-model="formData.tanggal_mulai"
                            class="date-input"
                        />
                    </n-form-item-gi>
                    <n-form-item-gi label="Tanggal Selesai">
                        <input
                            type="date"
                            v-model="formData.tanggal_selesai"
                            class="date-input"
                        />
                    </n-form-item-gi>
                </n-grid>
                <n-form-item label="Status">
                    <n-select
                        v-model:value="formData.status"
                        :options="statusOptions"
                        clearable
                    />
                </n-form-item>
            </n-form>

            <n-space justify="end">
                <n-button @click="closeModal">Batal</n-button>
                <n-button type="primary" @click="submitForm" :loading="saving">
                    {{ isEditMode ? "Simpan" : "Tambah" }}
                </n-button>
            </n-space>
        </n-modal>
    </div>
</template>

<script src="./Activity.ts" />

<style scoped>
/* Sembunyikan tombol expand panah bawaan Naive UI */
:deep(.activity-table .n-data-table-expand-trigger) {
    display: none !important;
}
:deep(.activity-table td.n-data-table-td--expand) {
    width: 0 !important;
    padding: 0 !important;
    overflow: hidden;
}
.date-input {
    width: 100%;
    height: 34px;
    padding: 0 10px;
    border: 1px solid var(--n-border-color, #e0e0e6);
    border-radius: 3px;
    font-size: 14px;
    color: var(--n-text-color, #333);
    background: var(--n-color, #fff);
    outline: none;
    box-sizing: border-box;
    transition: border-color 0.2s ease;
}
.date-input:focus {
    border-color: var(--n-primary-color, #18a058);
    box-shadow: 0 0 0 2px rgba(24, 160, 88, 0.15);
}
.date-input::-webkit-calendar-picker-indicator {
    cursor: pointer;
    opacity: 0.6;
}
.date-input::-webkit-calendar-picker-indicator:hover {
    opacity: 1;
}
</style>

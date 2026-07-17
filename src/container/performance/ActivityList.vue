<template>
    <div class="activity-list">
        <n-button type="primary" size="small" @click="openAddModal"
            >Tambah Uraian Tugas</n-button
        >
        <n-data-table
            :columns="columns"
            :data="tableData"
            :loading="loading"
            :scroll-x="1000"
            size="small"
            :bordered="true"
            striped
        />
        <!-- ── Modal Tambah / Edit ────────────────────────────── -->
        <n-modal
            v-model:show="isModalOpen"
            preset="dialog"
            :title="isEditMode ? 'Edit Uraian Tugas' : 'Tambah Uraian Tugas'"
            :style="{ width: '540px' }"
        >
            <n-form :model="formData" label-width="130">
                <n-form-item label="Nama Uraian Tugas" :required="true">
                    <n-input v-model:value="formData.name" placeholder="Nama Uraian Tugas" />
                </n-form-item>
                <n-form-item label="Deskripsi">
                    <n-input
                        v-model:value="formData.description"
                        type="textarea"
                        :autosize="{ minRows: 2, maxRows: 3 }"
                        placeholder="Deskripsi"
                    />
                </n-form-item>
                <n-grid :cols="2" :x-gap="12">
                    <n-form-item-gi label="Target">
                        <n-input-number v-model:value="formData.target" :min="0" clearable placeholder="Target" style="width:100%" />
                    </n-form-item-gi>
                    <n-form-item-gi label="Satuan">
                        <n-input v-model:value="formData.satuan" placeholder="Satuan" />
                    </n-form-item-gi>
                </n-grid>
                <n-form-item label="Status">
                    <n-select v-model:value="formData.status" :options="STATUS_OPTIONS" clearable />
                </n-form-item>
            </n-form>
            <template #action>
                <n-button @click="closeModal">Batal</n-button>
                <n-button type="primary" @click="submitForm" :loading="saving">Simpan</n-button>
            </template>
        </n-modal>
    </div>
</template>

<script src="./ActivityList.ts" />

<style scoped>
.activity-list {
    padding: 10px 16px 14px;
    background: #f0f4ff;
    border-top: 2px solid #c5d5f0;
}
</style>

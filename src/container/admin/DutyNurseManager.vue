<template>
    <div>
        <h3>Laporan Duty Nurse Manager</h3>

        <!-- Filter & Tambah -->
        <n-space class="mb-3" align="center" justify="space-between" wrap>
            <n-space align="center" wrap>
                <n-button type="primary" @click="openAddModal">
                    + Tambah Laporan
                </n-button>
                <n-select
                    v-model:value="filterStatus"
                    :options="statusOptions"
                    placeholder="Semua Status"
                    clearable
                    style="width: 220px"
                    @update:value="handleFilter"
                />
                <n-select
                    v-model:value="filterRuangId"
                    :options="orgOptions"
                    filterable
                    placeholder="Semua Ruang/Unit"
                    clearable
                    style="width: 200px"
                    @update:value="handleFilter"
                />
                <n-date-picker
                    v-model:value="filterTanggal"
                    value-format="yyyy-MM-dd"
                    type="date"
                    placeholder="Pilih Tanggal"
                    clearable
                    @update:value="handleFilter"
                />
                <n-button @click="resetFilter">Reset Filter</n-button>
            </n-space>
            <n-tag type="info">Total: {{ total }}</n-tag>
        </n-space>

        <!-- Tabel utama -->
        <n-data-table
            :columns="columns"
            :data="tableData"
            :loading="loading"
            :max-height="460"
            size="small"
        />

        <!-- Paginasi -->
        <n-pagination
            class="mt-3"
            v-model:page="currentPage"
            :page-count="Math.ceil(total / pageSize)"
            @update:page="handlePageChange"
        />
    </div>

    <!-- ══ Modal Form Add/Edit Laporan ═══════════════════════════════ -->
    <n-modal
        v-model:show="isModalOpen"
        preset="card"
        :title="isEditMode ? 'Edit Laporan Duty Nurse Manager' : 'Tambah Laporan Duty Nurse Manager'"
        :style="{ width: '820px' }"
    >
        <n-spin :show="formLoading" description="Memuat...">
            <n-form :model="formData" label-placement="top">
                <n-tabs type="segment" animated>
                    <!-- TABS 1: Informasi Umum -->
                    <n-tab-pane name="umum" tab="Informasi Umum">
                        <n-grid :cols="2" :x-gap="12">
                            <n-form-item-grid-item label="Tanggal" path="tanggal">
                                <n-date-picker
                                    v-model:value="formData.tanggal"
                                    value-format="yyyy-MM-dd"
                                    type="date"
                                    style="width: 100%"
                                />
                            </n-form-item-grid-item>

                            <n-form-item-grid-item label="Ruang/Unit" path="ruangId">
                                <n-select
                                    v-model:value="formData.ruangId"
                                    :options="orgOptions"
                                    filterable
                                    placeholder="Pilih Ruang/Unit"
                                />
                            </n-form-item-grid-item>

                            <n-form-item-grid-item label="Jumlah Perawat Jaga" path="jumlahPerawatJaga">
                                <n-input-number
                                    v-model:value="formData.jumlahPerawatJaga"
                                    :min="0"
                                    style="width: 100%"
                                />
                            </n-form-item-grid-item>

                            <n-form-item-grid-item label="Nama Perawat Jaga" path="perawatJagaId">
                                <n-select
                                    v-model:value="formData.perawatJagaId"
                                    :options="perawatOptions"
                                    filterable
                                    placeholder="Ketik nama untuk mencari..."
                                    clearable
                                    @search="(q) => searchEmployees(q, 'perawat')"
                                />
                            </n-form-item-grid-item>

                            <n-form-item-grid-item label="Dokter Jaga IGD/Bangsal" path="dokterJagaId">
                                <n-select
                                    v-model:value="formData.dokterJagaId"
                                    :options="dokterOptions"
                                    filterable
                                    placeholder="Ketik nama untuk mencari..."
                                    clearable
                                    @search="(q) => searchEmployees(q, 'dokter')"
                                />
                            </n-form-item-grid-item>

                            <n-form-item-grid-item label="Status Form">
                                <n-tag v-if="formData.status === 'draft'" type="default">Draft (Belum diisi Penanggungjawab)</n-tag>
                                <n-tag v-else-if="formData.status === 'proses'" type="warning">Proses (Siap diapprove Manajer)</n-tag>
                                <n-tag v-else-if="formData.status === 'disetujui manajer keperawatan'" type="success">Disetujui Manajer Keperawatan</n-tag>
                            </n-form-item-grid-item>
                        </n-grid>
                    </n-tab-pane>

                    <!-- TABS 2: FormGroup I (Audit & Penilaian) -->
                    <n-tab-pane name="group1" tab="Audit & Penilaian (I)">
                        <n-grid :cols="2" :x-gap="12">
                            <n-form-item-grid-item label="Ketepatan Absensi Perawat">
                                <n-radio-group v-model:value="formData.isAbsensiSesuai">
                                    <n-space>
                                        <n-radio :value="true">Sesuai</n-radio>
                                        <n-radio :value="false">Tidak Sesuai</n-radio>
                                    </n-space>
                                </n-radio-group>
                            </n-form-item-grid-item>

                            <n-form-item-grid-item label="Kerapian Seragam & Atribut">
                                <n-radio-group v-model:value="formData.isSeragamSesuai">
                                    <n-space>
                                        <n-radio :value="true">Sesuai</n-radio>
                                        <n-radio :value="false">Tidak Sesuai</n-radio>
                                    </n-space>
                                </n-radio-group>
                            </n-form-item-grid-item>

                            <n-form-item-grid-item label="Dokumentasi Asuhan Keperawatan">
                                <n-radio-group v-model:value="formData.isDokumentasiSesuai">
                                    <n-space>
                                        <n-radio :value="true">Sesuai</n-radio>
                                        <n-radio :value="false">Tidak Sesuai</n-radio>
                                    </n-space>
                                </n-radio-group>
                            </n-form-item-grid-item>

                            <n-form-item-grid-item label="Penerapan Hand Hygiene">
                                <n-radio-group v-model:value="formData.isHandHygieneSesuai">
                                    <n-space>
                                        <n-radio :value="true">Sesuai</n-radio>
                                        <n-radio :value="false">Tidak Sesuai</n-radio>
                                    </n-space>
                                </n-radio-group>
                            </n-form-item-grid-item>

                            <n-form-item-grid-item label="Penerapan Identifikasi Pasien">
                                <n-radio-group v-model:value="formData.isIdentifikasiSesuai">
                                    <n-space>
                                        <n-radio :value="true">Sesuai</n-radio>
                                        <n-radio :value="false">Tidak Sesuai</n-radio>
                                    </n-space>
                                </n-radio-group>
                            </n-form-item-grid-item>

                            <n-form-item-grid-item label="Komunikasi Efektif dengan Pasien">
                                <n-radio-group v-model:value="formData.isKomunikasiSesuai">
                                    <n-space>
                                        <n-radio :value="true">Sesuai</n-radio>
                                        <n-radio :value="false">Tidak Sesuai</n-radio>
                                    </n-space>
                                </n-radio-group>
                            </n-form-item-grid-item>

                            <n-form-item-grid-item label="Kepatuhan Penggunaan APD">
                                <n-radio-group v-model:value="formData.isApdSesuai">
                                    <n-space>
                                        <n-radio :value="true">Sesuai</n-radio>
                                        <n-radio :value="false">Tidak Sesuai</n-radio>
                                    </n-space>
                                </n-radio-group>
                            </n-form-item-grid-item>

                            <n-form-item-grid-item label="Kebersihan Ruangan & Lingkungan">
                                <n-radio-group v-model:value="formData.isKebersihanRuanganSesuai">
                                    <n-space>
                                        <n-radio :value="true">Sesuai</n-radio>
                                        <n-radio :value="false">Tidak Sesuai</n-radio>
                                    </n-space>
                                </n-radio-group>
                            </n-form-item-grid-item>
                        </n-grid>

                        <div class="section-divider">Kerusakan Sarpras</div>
                        <n-grid :cols="3" :x-gap="12">
                            <n-form-item-grid-item label="Alat Medis Rusak">
                                <n-input v-model:value="formData.alatMedisRusak" placeholder="Sebutkan alat medis yang rusak" />
                            </n-form-item-grid-item>
                            <n-form-item-grid-item label="Sarana Rusak">
                                <n-input v-model:value="formData.saranaRusak" placeholder="Sebutkan sarana yang rusak" />
                            </n-form-item-grid-item>
                            <n-form-item-grid-item label="Fasilitas Rusak">
                                <n-input v-model:value="formData.fasilitasRusak" placeholder="Sebutkan fasilitas yang rusak" />
                            </n-form-item-grid-item>
                        </n-grid>
                    </n-tab-pane>

                    <!-- TABS 3: FormGroup II (Rekapitulasi TT) -->
                    <n-tab-pane name="group2" tab="Rekapitulasi TT (II)">
                        <n-grid :cols="3" :x-gap="12" :y-gap="4">
                            <n-form-item-grid-item label="Jumlah TT">
                                <n-input-number v-model:value="formData.jumlahTt" :min="0" style="width: 100%" />
                            </n-form-item-grid-item>
                            <n-form-item-grid-item label="Jumlah Pasien">
                                <n-input-number v-model:value="formData.jumlahPasien" :min="0" style="width: 100%" />
                            </n-form-item-grid-item>
                            <n-form-item-grid-item label="Inden">
                                <n-input-number v-model:value="formData.inden" :min="0" style="width: 100%" />
                            </n-form-item-grid-item>
                            <n-form-item-grid-item label="Pulang Menunggu Adm/Jemputan">
                                <n-input-number v-model:value="formData.pulangMenunggu" :min="0" style="width: 100%" />
                            </n-form-item-grid-item>
                            <n-form-item-grid-item label="APS">
                                <n-input-number v-model:value="formData.aps" :min="0" style="width: 100%" />
                            </n-form-item-grid-item>
                            <n-form-item-grid-item label="Meninggal">
                                <n-input-number v-model:value="formData.meninggal" :min="0" style="width: 100%" />
                            </n-form-item-grid-item>
                            <n-form-item-grid-item label="Total Pasien Saat Disupervisi">
                                <n-input-number v-model:value="formData.totalPasienSupervisi" :min="0" style="width: 100%" />
                            </n-form-item-grid-item>
                        </n-grid>
                    </n-tab-pane>

                    <!-- TABS 4: FormGroup III (Penyebab, Tindak Lanjut & Penanggungjawab) -->
                    <n-tab-pane name="group3" tab="Tindak Lanjut & Notes (III)">
                        <n-form-item label="Penyebab">
                            <n-input
                                v-model:value="formData.penyebab"
                                type="textarea"
                                :rows="3"
                                placeholder="Jelaskan penyebab permasalahan..."
                            />
                        </n-form-item>
                        <n-form-item label="Tindak Lanjut / Rekomendasi">
                            <n-input
                                v-model:value="formData.tindakLanjut"
                                type="textarea"
                                :rows="3"
                                placeholder="Rincikan tindakan lanjut atau rekomendasi..."
                            />
                        </n-form-item>
                        <n-form-item label="Catatan / Laporan Umum">
                            <n-input
                                v-model:value="formData.catatan_umum"
                                type="textarea"
                                :rows="3"
                                placeholder="Rincikan laporan atau catatan umum lainnya..."
                            />
                        </n-form-item>

                        <n-grid :cols="2" :x-gap="12">
                            <n-form-item-grid-item label="Penanggungjawab Perawat Jaga">
                                <n-select
                                    v-model:value="formData.penanggungjawabId"
                                    :options="penanggungjawabOptions"
                                    filterable
                                    placeholder="Ketik nama untuk mencari..."
                                    clearable
                                    @search="(q) => searchEmployees(q, 'penanggungjawab')"
                                />
                            </n-form-item-grid-item>
                        </n-grid>
                    </n-tab-pane>
                </n-tabs>
            </n-form>
        </n-spin>

        <template #footer>
            <n-space justify="end">
                <n-button @click="isModalOpen = false">Batal</n-button>
                <n-button type="primary" :loading="formLoading" @click="submitForm">
                    {{ isEditMode ? 'Simpan Perubahan' : 'Simpan Laporan' }}
                </n-button>
            </n-space>
        </template>
    </n-modal>
</template>

<script src="./DutyNurseManager.ts" />

<style scoped>
.mb-3 { margin-bottom: 12px; }
.mt-3 { margin-top: 12px; }

.section-divider {
    font-size: 13px;
    font-weight: 700;
    margin: 18px 0 10px;
    padding-bottom: 4px;
    border-bottom: 1px dashed var(--n-border-color, #e0e0e0);
    color: var(--n-text-color-3, #888);
    text-transform: uppercase;
    letter-spacing: 0.5px;
}
</style>

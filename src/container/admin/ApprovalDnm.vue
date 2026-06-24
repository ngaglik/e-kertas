<template>
    <div>
        <h3>Persetujuan Laporan Duty Nurse Manager (Manajer Keperawatan)</h3>

        <!-- Filter -->
        <n-space class="mb-3" align="center" wrap>
            <n-select
                v-model:value="filterStatus"
                :options="statusOptions"
                placeholder="Pilih Status"
                clearable
                style="width: 260px"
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

    <!-- ══ Modal Detail View & Approve ═══════════════════════════════ -->
    <n-modal
        v-model:show="isModalOpen"
        preset="card"
        title="Detail Laporan & Persetujuan Manajer"
        :style="{ width: '820px' }"
    >
        <n-spin :show="formLoading" description="Memuat...">
            <n-form :model="formData" label-placement="top" :disabled="true">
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
                                    placeholder="Pilih Ruang/Unit"
                                />
                            </n-form-item-grid-item>

                            <n-form-item-grid-item label="Jumlah Perawat Jaga" path="jumlahPerawatJaga">
                                <n-input-number
                                    v-model:value="formData.jumlahPerawatJaga"
                                    style="width: 100%"
                                />
                            </n-form-item-grid-item>

                            <n-form-item-grid-item label="Nama Perawat Jaga" path="perawatJagaId">
                                <n-select
                                    v-model:value="formData.perawatJagaId"
                                    :options="perawatOptions"
                                />
                            </n-form-item-grid-item>

                            <n-form-item-grid-item label="Dokter Jaga IGD/Bangsal" path="dokterJagaId">
                                <n-select
                                    v-model:value="formData.dokterJagaId"
                                    :options="dokterOptions"
                                />
                            </n-form-item-grid-item>

                            <n-form-item-grid-item label="Status Form">
                                <n-tag v-if="formData.status === 'draft'" type="default">Draft (Belum diisi Penanggungjawab)</n-tag>
                                <n-tag v-else-if="formData.status === 'proses'" type="warning">Proses (Menunggu Approval Manajer)</n-tag>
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
                                <n-input v-model:value="formData.alatMedisRusak" />
                            </n-form-item-grid-item>
                            <n-form-item-grid-item label="Sarana Rusak">
                                <n-input v-model:value="formData.saranaRusak" />
                            </n-form-item-grid-item>
                            <n-form-item-grid-item label="Fasilitas Rusak">
                                <n-input v-model:value="formData.fasilitasRusak" />
                            </n-form-item-grid-item>
                        </n-grid>
                    </n-tab-pane>

                    <!-- TABS 3: FormGroup II (Rekapitulasi TT) -->
                    <n-tab-pane name="group2" tab="Rekapitulasi TT (II)">
                        <n-grid :cols="3" :x-gap="12" :y-gap="4">
                            <n-form-item-grid-item label="Jumlah TT">
                                <n-input-number v-model:value="formData.jumlahTt" style="width: 100%" />
                            </n-form-item-grid-item>
                            <n-form-item-grid-item label="Jumlah Pasien">
                                <n-input-number v-model:value="formData.jumlahPasien" style="width: 100%" />
                            </n-form-item-grid-item>
                            <n-form-item-grid-item label="Inden">
                                <n-input-number v-model:value="formData.inden" style="width: 100%" />
                            </n-form-item-grid-item>
                            <n-form-item-grid-item label="Pulang Menunggu Adm/Jemputan">
                                <n-input-number v-model:value="formData.pulangMenunggu" style="width: 100%" />
                            </n-form-item-grid-item>
                            <n-form-item-grid-item label="APS">
                                <n-input-number v-model:value="formData.aps" style="width: 100%" />
                            </n-form-item-grid-item>
                            <n-form-item-grid-item label="Meninggal">
                                <n-input-number v-model:value="formData.meninggal" style="width: 100%" />
                            </n-form-item-grid-item>
                            <n-form-item-grid-item label="Total Pasien Saat Disupervisi">
                                <n-input-number v-model:value="formData.totalPasienSupervisi" style="width: 100%" />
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
                            />
                        </n-form-item>
                        <n-form-item label="Tindak Lanjut / Rekomendasi">
                            <n-input
                                v-model:value="formData.tindakLanjut"
                                type="textarea"
                                :rows="3"
                            />
                        </n-form-item>
                        <n-form-item label="Catatan / Laporan Umum">
                            <n-input
                                v-model:value="formData.catatan_umum"
                                type="textarea"
                                :rows="3"
                            />
                        </n-form-item>

                        <n-grid :cols="2" :x-gap="12">
                            <n-form-item-grid-item label="Penanggungjawab Perawat Jaga">
                                <n-select
                                    v-model:value="formData.penanggungjawabId"
                                    :options="penanggungjawabOptions"
                                />
                            </n-form-item-grid-item>
                        </n-grid>
                    </n-tab-pane>
                </n-tabs>
            </n-form>
        </n-spin>

        <template #footer>
            <n-space justify="end">
                <n-button @click="isModalOpen = false">Tutup</n-button>
                <n-button
                    v-if="formData.status === 'proses'"
                    type="success"
                    @click="approveForm(formData.id)"
                >
                    ✓ Setujui Laporan
                </n-button>
            </n-space>
        </template>
    </n-modal>
</template>

<script src="./ApprovalDnm.ts" />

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

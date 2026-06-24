import { defineComponent, ref, computed, onMounted, h } from "vue";
import { useMessage, useDialog, NButton, NTag } from "naive-ui";
import { Config } from "@/constant/config";
import { apiFetch } from "@/services/apiClient";
import { getAuthData } from "@/services/authService";

export default defineComponent({
  setup() {
    const message = useMessage();
    const dialog = useDialog();
    const auth = getAuthData();

    const username = computed(() => auth?.username || "system");

    // ── Options ──────────────────────────────────────────────────────
    const orgOptions = ref<{ label: string; value: string }[]>([]);
    const perawatOptions = ref<{ label: string; value: number }[]>([]);
    const dokterOptions = ref<{ label: string; value: number }[]>([]);
    const penanggungjawabOptions = ref<{ label: string; value: number }[]>([]);

    const fetchOrgOptions = async () => {
      try {
        const res = (await apiFetch(`${Config.UrlBackend}/api/option/organization`, { method: "GET" })) as Response;
        if (!res || !res.ok) return;
        const result = await res.json();
        orgOptions.value = (result.data || result).map((x: any) => ({
          label: x.name,
          value: x.id,
        }));
      } catch {
        /* silent */
      }
    };

    // ══════════════════════════════════════════════════════════════════
    // LIST DATA & FILTER
    // ══════════════════════════════════════════════════════════════════
    const tableData = ref<any[]>([]);
    const loading = ref(false);
    const currentPage = ref(1);
    const pageSize = ref(15);
    const total = ref(0);
    const filterStatus = ref<string | null>("proses"); // Default ke 'proses' (Menunggu Persetujuan)
    const filterRuangId = ref<string | null>(null);
    const filterTanggal = ref<string | null>(null);

    const statusOptions = [
      { label: "Proses (Menunggu Persetujuan)", value: "proses" },
      { label: "Disetujui Manajer Keperawatan", value: "disetujui manajer keperawatan" },
    ];

    const fetchData = async (page = 1) => {
      loading.value = true;
      try {
        let url = `${Config.UrlBackend}/api/nurse/duty-nurse-managers?page=${page}&pageSize=${pageSize.value}`;
        if (filterStatus.value) {
          url += `&status=${encodeURIComponent(filterStatus.value)}`;
        } else {
          url += `&status=proses`;
        }
        if (filterRuangId.value) url += `&ruangId=${encodeURIComponent(filterRuangId.value)}`;
        if (filterTanggal.value) url += `&tanggal=${filterTanggal.value}`;

        const res = (await apiFetch(url, { method: "GET" })) as Response;
        if (!res || !res.ok) throw new Error("Gagal memuat data");
        const result = await res.json();
        tableData.value = result.data || [];
        currentPage.value = result.page || 1;
        total.value = result.total || 0;
      } catch (err) {
        message.error((err as Error).message);
      } finally {
        loading.value = false;
      }
    };

    const handlePageChange = (page: number) => {
      currentPage.value = page;
      fetchData(page);
    };

    const handleFilter = () => {
      currentPage.value = 1;
      fetchData(1);
    };

    const resetFilter = () => {
      filterStatus.value = "proses";
      filterRuangId.value = null;
      filterTanggal.value = null;
      handleFilter();
    };

    // ══════════════════════════════════════════════════════════════════
    // DETAIL MODAL (READ-ONLY VIEW)
    // ══════════════════════════════════════════════════════════════════
    const isModalOpen = ref(false);
    const formLoading = ref(false);

    const formData = ref({
      id: null as number | null,
      tanggal: "",
      ruangId: null as string | null,
      jumlahPerawatJaga: 0,
      perawatJagaId: null as number | null,
      dokterJagaId: null as number | null,
      status: "proses",

      isAbsensiSesuai: null as boolean | null,
      isSeragamSesuai: null as boolean | null,
      isDokumentasiSesuai: null as boolean | null,
      isHandHygieneSesuai: null as boolean | null,
      isIdentifikasiSesuai: null as boolean | null,
      isKomunikasiSesuai: null as boolean | null,
      isApdSesuai: null as boolean | null,
      isKebersihanRuanganSesuai: null as boolean | null,

      alatMedisRusak: "",
      saranaRusak: "",
      fasilitasRusak: "",

      jumlahTt: 0,
      jumlahPasien: 0,
      inden: 0,
      pulangMenunggu: 0,
      aps: 0,
      meninggal: 0,
      totalPasienSupervisi: 0,

      penyebab: "",
      tindakLanjut: "",
      catatan_umum: "",
      penanggungjawabId: null as number | null,
    });

    const openDetailModal = async (row: any) => {
      isModalOpen.value = true;
      formLoading.value = true;
      try {
        const res = (await apiFetch(`${Config.UrlBackend}/api/nurse/duty-nurse-managers/${row.id}`, { method: "GET" })) as Response;
        if (!res || !res.ok) throw new Error("Gagal mengambil detail data");
        const result = await res.json();
        const data = result.data;

        formData.value = {
          id: data.id,
          tanggal: data.tanggal,
          ruangId: data.ruangId,
          jumlahPerawatJaga: data.jumlahPerawatJaga,
          perawatJagaId: data.perawatJagaId ? Number(data.perawatJagaId) : null,
          dokterJagaId: data.dokterJagaId ? Number(data.dokterJagaId) : null,
          status: data.status,

          isAbsensiSesuai: data.isAbsensiSesuai,
          isSeragamSesuai: data.isSeragamSesuai,
          isDokumentasiSesuai: data.isDokumentasiSesuai,
          isHandHygieneSesuai: data.isHandHygieneSesuai,
          isIdentifikasiSesuai: data.isIdentifikasiSesuai,
          isKomunikasiSesuai: data.isKomunikasiSesuai,
          isApdSesuai: data.isApdSesuai,
          isKebersihanRuanganSesuai: data.isKebersihanRuanganSesuai,

          alatMedisRusak: data.alatMedisRusak || "",
          saranaRusak: data.saranaRusak || "",
          fasilitasRusak: data.fasilitasRusak || "",

          jumlahTt: data.jumlahTt,
          jumlahPasien: data.jumlahPasien,
          inden: data.inden,
          pulangMenunggu: data.pulangMenunggu,
          aps: data.aps,
          meninggal: data.meninggal,
          totalPasienSupervisi: data.totalPasienSupervisi,

          penyebab: data.penyebab || "",
          tindakLanjut: data.tindakLanjut || "",
          catatan_umum: data.catatanUmum || "",
          penanggungjawabId: data.penanggungjawabId ? Number(data.penanggungjawabId) : null,
        };

        perawatOptions.value = data.perawatJagaId ? [{ label: row.perawatJagaName || `ID: ${data.perawatJagaId}`, value: Number(data.perawatJagaId) }] : [];
        dokterOptions.value = data.dokterJagaId ? [{ label: row.dokterJagaName || `ID: ${data.dokterJagaId}`, value: Number(data.dokterJagaId) }] : [];
        penanggungjawabOptions.value = data.penanggungjawabId ? [{ label: row.penanggungjawabName || `ID: ${data.penanggungjawabId}`, value: Number(data.penanggungjawabId) }] : [];
      } catch (err) {
        message.error((err as Error).message);
        isModalOpen.value = false;
      } finally {
        formLoading.value = false;
      }
    };

    const approveForm = (id: number) => {
      dialog.info({
        title: "Persetujuan Laporan",
        content: "Apakah Anda yakin ingin menyetujui laporan Duty Nurse Manager ini?",
        positiveText: "Setujui",
        negativeText: "Batal",
        onPositiveClick: async () => {
          try {
            const res = (await apiFetch(
              `${Config.UrlBackend}/api/nurse/duty-nurse-managers/${id}/approve`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ updatedBy: username.value }),
              },
            )) as Response;

            if (!res || !res.ok) {
              const err = res ? await res.json() : null;
              throw new Error(err?.message || "Gagal menyetujui data");
            }

            message.success("Laporan berhasil disetujui");
            isModalOpen.value = false;
            await fetchData(currentPage.value);
          } catch (err) {
            message.error((err as Error).message);
          }
        },
      });
    };

    const columns = [
      {
        title: "Aksi",
        key: "actions",
        width: 180,
        render(row: any) {
          const btns = [
            h(
              NButton,
              {
                size: "small",
                type: "info",
                onClick: () => openDetailModal(row),
              },
              { default: () => "Detail & Approve" },
            ),
          ];

          if (row.status === "proses") {
            btns.push(
              h(
                NButton,
                {
                  size: "small",
                  type: "success",
                  onClick: () => approveForm(row.id),
                },
                { default: () => "Approve" },
              ),
            );
          }

          return h("div", { style: { display: "flex", gap: "6px" } }, btns);
        },
      },
      { title: "Tanggal", key: "tanggal", width: 110 },
      { title: "Ruang/Unit", key: "ruangName" },
      { title: "Perawat Jaga", key: "perawatJagaName" },
      { title: "Dokter Jaga", key: "dokterJagaName" },
      {
        title: "Status",
        key: "status",
        width: 220,
        render(row: any) {
          let type: "default" | "warning" | "success" = "default";
          let label = "Draft";

          if (row.status === "proses") {
            type = "warning";
            label = "Menunggu Persetujuan";
          } else if (row.status === "disetujui manajer keperawatan") {
            type = "success";
            label = "Disetujui Manajer";
          }

          return h(NTag, { type, size: "small" }, { default: () => label });
        },
      },
      { title: "Penanggungjawab", key: "penanggungjawabName" },
    ];

    onMounted(() => {
      fetchOrgOptions();
      fetchData(1);
    });

    return {
      orgOptions,
      perawatOptions,
      dokterOptions,
      penanggungjawabOptions,
      statusOptions,
      tableData,
      loading,
      columns,
      currentPage,
      pageSize,
      total,
      filterStatus,
      filterRuangId,
      filterTanggal,
      handlePageChange,
      handleFilter,
      resetFilter,
      // modal
      isModalOpen,
      formLoading,
      formData,
      openDetailModal,
      approveForm,
    };
  },
});

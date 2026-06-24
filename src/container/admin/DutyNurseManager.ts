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

    // ── Logged In User Organization ──────────────────────────────────
    // Biasanya tersimpan di auth.employee[0]?.organizationId atau sejenisnya
    const userOrgId = computed(() => {
      if (auth?.employee && auth.employee.length > 0) {
        return (
          auth.employee[0].organizationId || auth.employee[0].organization_id
        );
      }
      return null;
    });

    const username = computed(() => auth?.username || "system");

    // ── Options ──────────────────────────────────────────────────────
    const orgOptions = ref<{ label: string; value: string }[]>([]);
    const employeeOptions = ref<{ label: string; value: number }[]>([]);

    const fetchOrgOptions = async () => {
      try {
        const res = (await apiFetch(
          `${Config.UrlBackend}/api/option/organization`,
          { method: "GET" },
        )) as Response;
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

    // Fungsi pencarian pegawai untuk select dropdown
    const perawatOptions = ref<{ label: string; value: number }[]>([]);
    const dokterOptions = ref<{ label: string; value: number }[]>([]);
    const penanggungjawabOptions = ref<{ label: string; value: number }[]>([]);

    const searchEmployees = async (
      query: string,
      type: "perawat" | "dokter" | "penanggungjawab",
    ) => {
      try {
        const res = (await apiFetch(
          `${Config.UrlBackend}/api/option/employee?q=${encodeURIComponent(query)}`,
          { method: "GET" },
        )) as Response;
        if (!res || !res.ok) return;
        const result = await res.json();
        const mapped = (result.data || []).map((x: any) => ({
          label: x.name,
          value: Number(x.id),
        }));

        if (type === "perawat") perawatOptions.value = mapped;
        if (type === "dokter") dokterOptions.value = mapped;
        if (type === "penanggungjawab") penanggungjawabOptions.value = mapped;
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
    const filterStatus = ref<string | null>(null);
    const filterRuangId = ref<string | null>(null);
    const filterTanggal = ref<string | null>(null);

    const statusOptions = [
      { label: "Draft", value: "draft" },
      { label: "Proses", value: "proses" },
      {
        label: "Disetujui Manajer Keperawatan",
        value: "disetujui manajer keperawatan",
      },
    ];

    const fetchData = async (page = 1) => {
      loading.value = true;
      try {
        let url = `${Config.UrlBackend}/api/nurse/duty-nurse-managers?page=${page}&pageSize=${pageSize.value}`;
        if (filterStatus.value)
          url += `&status=${encodeURIComponent(filterStatus.value)}`;
        if (filterRuangId.value)
          url += `&ruangId=${encodeURIComponent(filterRuangId.value)}`;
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
      filterStatus.value = null;
      filterRuangId.value = null;
      filterTanggal.value = null;
      handleFilter();
    };

    // ══════════════════════════════════════════════════════════════════
    // FORM ADD/EDIT MODAL
    // ══════════════════════════════════════════════════════════════════
    const isModalOpen = ref(false);
    const isEditMode = ref(false);
    const formLoading = ref(false);

    // Initial state form
    const initForm = () => ({
      id: null as number | null,
      tanggal: new Date().toISOString().split("T")[0],
      ruangId: userOrgId.value as string | null, // by system default
      jumlahPerawatJaga: 0,
      perawatJagaId: null as number | null,
      dokterJagaId: null as number | null,
      status: "draft",

      // FormGroup I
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

      // FormGroup II
      jumlahTt: 0,
      jumlahPasien: 0,
      inden: 0,
      pulangMenunggu: 0,
      aps: 0,
      meninggal: 0,
      totalPasienSupervisi: 0,

      // FormGroup III
      penyebab: "",
      tindakLanjut: "",
      catatan_umum: "",
      penanggungjawabId: null as number | null,
    });

    const formData = ref(initForm());

    const openAddModal = () => {
      isEditMode.value = false;
      formData.value = initForm();
      // Pre-populate dropdowns
      perawatOptions.value = [];
      dokterOptions.value = [];
      penanggungjawabOptions.value = [];
      isModalOpen.value = true;
    };

    const openEditModal = async (row: any) => {
      isEditMode.value = true;
      isModalOpen.value = true;
      formLoading.value = true;
      try {
        const res = (await apiFetch(
          `${Config.UrlBackend}/api/nurse/duty-nurse-managers/${row.id}`,
          { method: "GET" },
        )) as Response;
        if (!res || !res.ok) throw new Error("Gagal mengambil detail data");
        const result = await res.json();
        const data = result.data;

        // Set form data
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
          penanggungjawabId: data.penanggungjawabId
            ? Number(data.penanggungjawabId)
            : null,
        };

        // Load pre-selected employees into options so the select shows their name
        if (data.perawatJagaId) {
          perawatOptions.value = [
            {
              label: row.perawatJagaName || `ID: ${data.perawatJagaId}`,
              value: Number(data.perawatJagaId),
            },
          ];
        }
        if (data.dokterJagaId) {
          dokterOptions.value = [
            {
              label: row.dokterJagaName || `ID: ${data.dokterJagaId}`,
              value: Number(data.dokterJagaId),
            },
          ];
        }
        if (data.penanggungjawabId) {
          penanggungjawabOptions.value = [
            {
              label: row.penanggungjawabName || `ID: ${data.penanggungjawabId}`,
              value: Number(data.penanggungjawabId),
            },
          ];
        }
      } catch (err) {
        message.error((err as Error).message);
        isModalOpen.value = false;
      } finally {
        formLoading.value = false;
      }
    };

    const submitForm = async () => {
      if (!formData.value.tanggal) {
        message.warning("Tanggal wajib diisi");
        return;
      }
      formLoading.value = true;
      try {
        const body = {
          tanggal: formData.value.tanggal,
          ruangId: formData.value.ruangId,
          jumlahPerawatJaga: formData.value.jumlahPerawatJaga,
          perawatJagaId: formData.value.perawatJagaId,
          dokterJagaId: formData.value.dokterJagaId,

          isAbsensiSesuai: formData.value.isAbsensiSesuai,
          isSeragamSesuai: formData.value.isSeragamSesuai,
          isDokumentasiSesuai: formData.value.isDokumentasiSesuai,
          isHandHygieneSesuai: formData.value.isHandHygieneSesuai,
          isIdentifikasiSesuai: formData.value.isIdentifikasiSesuai,
          isKomunikasiSesuai: formData.value.isKomunikasiSesuai,
          isApdSesuai: formData.value.isApdSesuai,
          isKebersihanRuanganSesuai: formData.value.isKebersihanRuanganSesuai,

          alatMedisRusak: formData.value.alatMedisRusak,
          saranaRusak: formData.value.saranaRusak,
          fasilitasRusak: formData.value.fasilitasRusak,

          jumlahTt: formData.value.jumlahTt,
          jumlahPasien: formData.value.jumlahPasien,
          inden: formData.value.inden,
          pulangMenunggu: formData.value.pulangMenunggu,
          aps: formData.value.aps,
          meninggal: formData.value.meninggal,
          totalPasienSupervisi: formData.value.totalPasienSupervisi,

          penyebab: formData.value.penyebab,
          tindakLanjut: formData.value.tindakLanjut,
          catatanUmum: formData.value.catatan_umum,
          penanggungjawabId: formData.value.penanggungjawabId,
          createdBy: username.value,
          updatedBy: username.value,
        };

        const url = isEditMode.value
          ? `${Config.UrlBackend}/api/nurse/duty-nurse-managers/${formData.value.id}`
          : `${Config.UrlBackend}/api/nurse/duty-nurse-managers`;
        const method = isEditMode.value ? "PUT" : "POST";

        const res = (await apiFetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        })) as Response;

        if (!res || !res.ok) {
          const err = res ? await res.json() : null;
          throw new Error(err?.message || "Gagal menyimpan data");
        }

        message.success(
          isEditMode.value
            ? "Data berhasil diperbarui"
            : "Data berhasil disimpan",
        );
        isModalOpen.value = false;
        await fetchData(currentPage.value);
      } catch (err) {
        message.error((err as Error).message);
      } finally {
        formLoading.value = false;
      }
    };

    const deleteRow = (row: any) => {
      dialog.warning({
        title: "Konfirmasi Hapus",
        content: `Hapus laporan Duty Nurse Manager tanggal ${row.tanggal}?`,
        positiveText: "Hapus",
        negativeText: "Batal",
        onPositiveClick: async () => {
          try {
            const res = (await apiFetch(
              `${Config.UrlBackend}/api/nurse/duty-nurse-managers/${row.id}`,
              { method: "DELETE" },
            )) as Response;
            if (!res || !res.ok) {
              const err = res ? await res.json() : null;
              throw new Error(err?.message || "Gagal menghapus");
            }
            message.success("Laporan berhasil dihapus");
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
        width: 140,
        render(row: any) {
          const btns = [
            h(
              NButton,
              {
                size: "small",
                type: "primary",
                onClick: () => openEditModal(row),
                disabled: row.status === "disetujui manajer keperawatan",
              },
              { default: () => "Edit" },
            ),
          ];

          btns.push(
            h(
              NButton,
              {
                size: "small",
                type: "error",
                onClick: () => deleteRow(row),
                disabled: row.status === "disetujui manajer keperawatan",
              },
              { default: () => "Hapus" },
            ),
          );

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
        width: 180,
        render(row: any) {
          let type: "default" | "warning" | "success" = "default";
          let label = "Draft";

          if (row.status === "proses") {
            type = "warning";
            label = "Proses (Butuh Approval)";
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
      // options
      orgOptions,
      perawatOptions,
      dokterOptions,
      penanggungjawabOptions,
      searchEmployees,
      statusOptions,
      // list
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
      isEditMode,
      formLoading,
      formData,
      openAddModal,
      submitForm,
    };
  },
});

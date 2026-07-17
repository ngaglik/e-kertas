import { defineComponent, ref, h, computed, onMounted } from "vue";
import { useMessage, NButton, NTag } from "naive-ui";
import { apiFetch } from "@/services/apiClient";
import { Config } from "@/constant/config";
import TaskPanel from "./TaskPanel.vue";

type ActivityItem = {
  id: number;
  program_id: number;
  name: string | null;
  description: string | null;
  target: number | null;
  satuan: string | null;
  tanggal_mulai: string | null;
  tanggal_selesai: string | null;
  status: string | null;
  sort_order: number | null;
  program_name?: string | null;
};

type ProgramOption = {
  label: string;
  value: number;
};

const STATUS_OPTIONS = [
  { label: "Direncanakan", value: "planned" },
  { label: "Sedang Berjalan", value: "on_progress" },
  { label: "Selesai", value: "done" },
  { label: "Ditunda", value: "postponed" },
];

const STATUS_LABEL: Record<string, string> = {
  planned: "Direncanakan",
  on_progress: "Berjalan",
  done: "Selesai",
  postponed: "Ditunda",
};

const STATUS_TYPE: Record<string, "default" | "info" | "success" | "warning"> =
  {
    planned: "default",
    on_progress: "info",
    done: "success",
    postponed: "warning",
  };

export default defineComponent({
  setup() {
    const message = useMessage();

    const loading = ref(false);
    const saving = ref(false);

    const filter = ref<{
      programId: number | null;
    }>({
      programId: null,
    });

    const tableData = ref<ActivityItem[]>([]);
    const expandedRowKeys = ref<(string | number)[]>([]);

    const isModalOpen = ref(false);
    const isEditMode = ref(false);

    const emptyForm = (): ActivityItem => ({
      id: 0,
      program_id: 0,
      name: "",
      description: "",
      target: null,
      satuan: "",
      tanggal_mulai: null,
      tanggal_selesai: null,
      status: "planned",
      sort_order: null,
    });

    const formData = ref<ActivityItem>(emptyForm());

    // ── Program options ───────────────────────────────────────────────────
    const programOptions = ref<ProgramOption[]>([]);
    const programLoading = ref(false);

    const loadPrograms = async () => {
      programLoading.value = true;
      try {
        const res = (await apiFetch(
          `${Config.UrlBackend}/api/perf/work-program?categoryId=2`,
          { method: "GET" },
        )) as Response | void;
        if (!res?.ok) return;
        const json: any = await res.json();
        const list = json.data ?? json.Data ?? [];
        programOptions.value = (list as { id: number; name: string }[]).map(
          (p) => ({
            label: p.name ?? `Program #${p.id}`,
            value: p.id,
          }),
        );
      } catch (_) {
        programOptions.value = [];
      } finally {
        programLoading.value = false;
      }
    };

    // ── Data load ─────────────────────────────────────────────────────────
    const reload = async () => {
      try {
        loading.value = true;
        const params = new URLSearchParams();
        if (filter.value.programId)
          params.set("programId", String(filter.value.programId));

        const res = (await apiFetch(
          `${Config.UrlBackend}/api/perf/activity?${params.toString()}`,
          { method: "GET" },
        )) as Response | void;

        if (!res) throw new Error("Unauthorized");
        if (!res.ok) throw new Error(`Server error (${res.status})`);

        const json: any = await res.json();
        tableData.value = json.data ?? json.Data ?? [];
      } catch (e: any) {
        message.error(e?.message || "Gagal memuat kegiatan");
      } finally {
        loading.value = false;
      }
    };

    // ── Modal ─────────────────────────────────────────────────────────────
    const openAddModal = () => {
      isEditMode.value = false;
      formData.value = emptyForm();
      isModalOpen.value = true;
    };

    const openEditModal = (row: ActivityItem) => {
      isEditMode.value = true;
      formData.value = { ...row };
      isModalOpen.value = true;
    };

    const closeModal = () => {
      isModalOpen.value = false;
    };

    const submitForm = async () => {
      if (!formData.value.name?.trim()) {
        message.warning("Nama kegiatan wajib diisi");
        return;
      }
      if (!formData.value.program_id) {
        message.warning("Program kerja wajib dipilih");
        return;
      }
      try {
        saving.value = true;

        const payload = {
          program_id: formData.value.program_id,
          name: formData.value.name?.trim(),
          description: formData.value.description || null,
          target: formData.value.target ?? null,
          satuan: formData.value.satuan || null,
          tanggal_mulai: formData.value.tanggal_mulai || null,
          tanggal_selesai: formData.value.tanggal_selesai || null,
          status: formData.value.status || "planned",
        };

        const url = isEditMode.value
          ? `${Config.UrlBackend}/api/perf/activity/${formData.value.id}`
          : `${Config.UrlBackend}/api/perf/activity`;

        const method = isEditMode.value ? "PUT" : "POST";

        const res = (await apiFetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })) as Response | void;

        if (!res) throw new Error("Unauthorized");
        if (!res.ok) {
          const errJson = await res.json().catch(() => null);
          throw new Error(errJson?.message || `Server error (${res.status})`);
        }

        message.success(
          isEditMode.value ? "Kegiatan diperbarui" : "Kegiatan ditambahkan",
        );
        closeModal();
        await reload();
      } catch (e: any) {
        message.error(e?.message || "Gagal menyimpan kegiatan");
      } finally {
        saving.value = false;
      }
    };

    const deleteRow = async (row: ActivityItem) => {
      try {
        const confirmText = `Hapus kegiatan "${row.name ?? "-"}"?`;
        if (!confirm(confirmText)) return;

        const res = (await apiFetch(
          `${Config.UrlBackend}/api/perf/activity/${row.id}`,
          { method: "DELETE" },
        )) as Response | void;

        if (!res) throw new Error("Unauthorized");
        if (!res.ok) {
          const errJson = await res.json().catch(() => null);
          throw new Error(errJson?.message || `Server error (${res.status})`);
        }

        message.success("Kegiatan dihapus");
        await reload();
      } catch (e: any) {
        message.error(e?.message || "Gagal menghapus kegiatan");
      }
    };

    const themeOverrides = {
      DataTable: {
        thColor: "#eeeeee",
        tdColor: "#f5f5f5",
        borderColor: "#e0e0e0",
      },
    };

    // ── Columns ───────────────────────────────────────────────────────────
    const columns = [
      {
        type: "expand" as const,
        expandable: () => true,
        renderExpand: (row: ActivityItem) => {
          return h(TaskPanel, {
            activityId: row.id,
          });
        },
      },
      { title: "ID", key: "id", width: 70 },
      { title: "Nama Kegiatan", key: "name", minWidth: 200 },
      {
        title: "Target",
        key: "target",
        width: 130,
        render: (row: ActivityItem) =>
          row.target != null
            ? String(row.target) + (row.satuan ? " " + row.satuan : "")
            : "—",
      },
      {
        title: "Tanggal Mulai",
        key: "tanggal_mulai",
        width: 120,
        render: (row: ActivityItem) => row.tanggal_mulai ?? "—",
      },
      {
        title: "Tanggal Selesai",
        key: "tanggal_selesai",
        width: 120,
        render: (row: ActivityItem) => row.tanggal_selesai ?? "—",
      },
      {
        title: "Status",
        key: "status",
        width: 130,
        render: (row: ActivityItem) =>
          row.status
            ? h(
                NTag,
                {
                  type: STATUS_TYPE[row.status] ?? "default",
                  size: "small",
                  round: true,
                },
                {
                  default: () => STATUS_LABEL[row.status] ?? row.status,
                },
              )
            : "—",
      },
      {
        title: "Aksi",
        key: "actions",
        width: 160,
        render: (row: ActivityItem) =>
          h("div", { style: "display:flex; gap:6px;" }, [
            h(
              NButton,
              { size: "small", onClick: () => openEditModal(row) },
              { default: () => "Edit" },
            ),
            h(
              NButton,
              {
                size: "small",
                type: "error",
                onClick: () => deleteRow(row),
              },
              { default: () => "Hapus" },
            ),
          ]),
      },
    ];

    // ── Lifecycle ────────────────────────────────────────────────────────
    onMounted(async () => {
      await loadPrograms();
      await reload();
    });

    return {
      loading,
      saving,
      filter,
      tableData,
      columns,
      expandedRowKeys,
      isModalOpen,
      isEditMode,
      formData,
      statusOptions: STATUS_OPTIONS,
      themeOverrides,
      programOptions,
      programLoading,
      reload,
      openAddModal,
      openEditModal,
      closeModal,
      submitForm,
    };
  },
});

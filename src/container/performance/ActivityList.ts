import { defineComponent, ref, h, onMounted } from "vue";
import { useMessage, NButton, NTag } from "naive-ui";
import { apiFetch } from "@/services/apiClient";
import { Config } from "@/constant/config";

type ActivityItem = {
  id: number;
  program_id: number;
  name: string | null;
  description: string | null;
  target: number | null;
  satuan: string | null;
  status: string | null;
  sort_order: number | null;
};

const STATUS_LABEL: Record<string, string> = {
  planned: "Direncanakan",
  on_progress: "Berjalan",
  done: "Selesai",
  postponed: "Ditunda",
};

const STATUS_TYPE: Record<string, "default" | "info" | "success" | "warning"> = {
  planned: "default",
  on_progress: "info",
  done: "success",
  postponed: "warning",
};

const STATUS_OPTIONS = [
  { label: "Direncanakan", value: "planned" },
  { label: "Sedang Berjalan", value: "on_progress" },
  { label: "Selesai", value: "done" },
  { label: "Ditunda", value: "postponed" },
];

export default defineComponent({
  name: "ActivityList",
  props: {
    programId: { type: Number, required: true },
    categoryId: { type: Number, default: 2 },
  },
  setup(props) {
    const message = useMessage();
    const loading = ref(false);
    const saving = ref(false);
    const tableData = ref<ActivityItem[]>([]);
    const isModalOpen = ref(false);
    const isEditMode = ref(false);

    const emptyForm = (): ActivityItem => ({
      id: 0,
      program_id: props.programId,
      name: "",
      description: "",
      target: null,
      satuan: "",
      status: "planned",
      sort_order: null,
    });

    const formData = ref<ActivityItem>(emptyForm());

    const reload = async () => {
      loading.value = true;
      try {
        const res = (await apiFetch(
          `${Config.UrlBackend}/api/perf/activity?programId=${props.programId}&categoryId=${props.categoryId}`,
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
      saving.value = true;
      try {
        const payload = {
          program_id: props.programId,
          name: formData.value.name?.trim(),
          description: formData.value.description || null,
          target: formData.value.target ?? null,
          satuan: formData.value.satuan || null,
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

        message.success(isEditMode.value ? "Kegiatan diperbarui" : "Kegiatan ditambahkan");
        closeModal();
        await reload();
      } catch (e: any) {
        message.error(e?.message || "Gagal menyimpan kegiatan");
      } finally {
        saving.value = false;
      }
    };

    const deleteRow = async (row: ActivityItem) => {
      if (!confirm(`Hapus kegiatan "${row.name ?? "-"}"?`)) return;
      try {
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

    const columns = [
      { title: "Nama Kegiatan", key: "name", minWidth: 180 },
      {
        title: "Target",
        key: "target",
        width: 110,
        render: (row: ActivityItem) =>
          row.target != null ? String(row.target) + (row.satuan ? " " + row.satuan : "") : "—",
      },
      {
        title: "Status",
        key: "status",
        width: 120,
        render: (row: ActivityItem) =>
          row.status
            ? h(NTag, { type: STATUS_TYPE[row.status] ?? "default", size: "small", round: true },
                { default: () => STATUS_LABEL[row.status] ?? row.status })
            : "—",
      },
      {
        title: "Aksi",
        key: "actions",
        width: 140,
        render: (row: ActivityItem) =>
          h("div", { style: "display:flex; gap:6px;" }, [
            h(NButton, { size: "small", onClick: () => openEditModal(row) }, { default: () => "Edit" }),
            h(NButton, { size: "small", type: "error", onClick: () => deleteRow(row) }, { default: () => "Hapus" }),
          ]),
      },
    ];

    onMounted(() => void reload());

    return {
      loading, saving, tableData, columns,
      isModalOpen, isEditMode, formData,
      STATUS_OPTIONS,
      openAddModal, closeModal, submitForm, openEditModal,
    };
  },
});

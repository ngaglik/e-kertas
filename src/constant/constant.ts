export const LAYOUT_ITEMS = [
  {
    label: "Dashboard",
    key: "/",
  },
  {
    label: "Manajerial",
    key: "/Manajerial",
    children: [
      {
        label: "Pengorganisasian",
        key: "/OrganizationGuideline",
      },
      {
        label: "Program Kerja",
        key: "/WorkProgram",
      },
      {
        label: "Kegiatan",
        key: "/Activity",
      },
      {
        label: "Indikator Kinerja Unit",
        key: "/Iku",
      }
      ]
  },
  {
    label: "Personal",
    key: "/Personal",
    children: [
      {
        label: "Uraian Tugas",
        key: "/JobDesc",
      },
      {
        label: "Tugas",
        key: "/Task",
      },
      {
        label: "Pelaksanaan Tugas",
        key: "/TaskExecution",
      },
      {
        label: "Indikator Kinerja Individu",
        key: "/IndikatorKinerja",
      },
    ]
  },

];

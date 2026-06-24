import { createRouter, createWebHistory } from "vue-router";
import WorkProgram from "@/container/performance/WorkProgram.vue";
import WorkProgramDashboard from "@/container/performance/WorkProgramDashboard.vue";
import JobDesc from "@/container/performance/JobDesc.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/WorkProgram",
      component: WorkProgram,
    },
    {
      path: "/JobDesc",
      component: JobDesc,
    },
    {
      path: "/",
      component: WorkProgramDashboard,
    },
  ],
});

export default router;

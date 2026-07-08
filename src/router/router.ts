import { createRouter, createWebHistory } from "vue-router";
import OrganizationGuideline from "@/container/performance/OrganizationGuideline.vue";
import WorkProgram from "@/container/performance/WorkProgram.vue";
import WorkProgramDashboard from "@/container/performance/WorkProgramDashboard.vue";
import JobDesc from "@/container/performance/JobDesc.vue";
import TaskExecution from "@/container/performance/TaskExecution.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/OrganizationGuideline",
      component: OrganizationGuideline,
    },
    {
      path: "/WorkProgram",
      component: WorkProgram,
    },
    {
      path: "/JobDesc",
      component: JobDesc,
    },
    {
      path: "/TaskExecution",
      component: TaskExecution,
    },
    {
      path: "/",
      component: WorkProgramDashboard,
    },
  ],
});

export default router;

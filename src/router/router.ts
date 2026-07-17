import { createRouter, createWebHistory } from "vue-router";
import OrganizationGuideline from "@/container/performance/OrganizationGuideline.vue";
import WorkProgram from "@/container/performance/WorkProgram.vue";
import WorkProgramDashboard from "@/container/performance/WorkProgramDashboard.vue";
import Task from "@/container/performance/Task.vue";
import TaskExecution from "@/container/performance/TaskExecution.vue";
import Activity from "@/container/performance/Activity.vue";
import JobDesc from "@/container/performance/JobDesc.vue";
import IndikatorKinerja from "@/container/performance/IndikatorKinerja.vue";
import Iku from "@/container/performance/Iku.vue";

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
      path: "/Task",
      component: Task,
    },
    {
      path: "/TaskExecution",
      component: TaskExecution,
    },
    {
      path: "/Activity",
      component: Activity,
    },
    {
      path: "/Activity",
      component: Activity,
    },
    {
      path: "/JobDesc",
      component: JobDesc,
    },
    {
      path: "/Iku",
      component: Iku,
    },
    {
      path: "/",
      component: WorkProgramDashboard,
    },
  ],
});

export default router;

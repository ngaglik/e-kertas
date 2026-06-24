<template>
    <div class="dashboard-container">
        <n-card title="Super Duty Nurse manager" :segmented="segmented">
            <n-space vertical> </n-space>
        </n-card>
    </div>
</template>

<script setup lang="ts">
import { ref } from "vue";

const segmented = {
    content: "soft",
    footer: "soft",
};
</script>

<style scoped>
.dashboard-container {
    padding: 20px;
}
</style>

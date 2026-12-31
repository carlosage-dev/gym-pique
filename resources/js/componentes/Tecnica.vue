<template>
    <!-- La etiqueta de "Superserie" o "Dropset" -->
    <span class="distintivo"><slot /></span>
</template>

<style scoped>
.distintivo {
    flex: none;
    padding: 3px 6px;
    border-radius: 6px;
    background: var(--acento);
    font-size: 10px;
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: #0b0b0c;
}
</style>

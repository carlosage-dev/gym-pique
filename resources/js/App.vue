<template>
    <main>
        <RouterView />
    </main>

    <nav v-if="!$route.meta.publica">
        <RouterLink to="/">Hoy</RouterLink>
        <RouterLink to="/ejercicios">Ejercicios</RouterLink>
        <RouterLink to="/rutina">Rutina</RouterLink>
        <RouterLink to="/kcal">Kcal</RouterLink>
        <RouterLink to="/pique">Pique</RouterLink>
    </nav>
</template>

<style scoped>
main {
    min-height: 100vh;
    padding: 24px 16px 88px;
    background: #0b0b0c;
    color: #f5f5f2;
}

nav {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    height: 64px;
    background: #161618;
}

nav a {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    color: #a3a3a8;
}

nav a.router-link-exact-active {
    color: #e4ff1a;
}
</style>
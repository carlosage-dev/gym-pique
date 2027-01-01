<template>
    <!-- El mismo dibujo que el icono de la app: la T y la P, con el rayo dentro -->
    <svg viewBox="0 0 512 512" aria-hidden="true">
        <defs>
            <radialGradient id="fondo-logo" cx=".5" cy=".4" r=".78">
                <stop offset="0" stop-color="#20231a" />
                <stop offset="1" stop-color="#0b0b0c" />
            </radialGradient>
        </defs>
        <rect width="512" height="512" fill="url(#fondo-logo)" />
        <g transform="translate(256 256) scale(.87) translate(-272 -256)">
            <g transform="translate(256 256) skewX(-11) translate(-256 -256)">
                <path d="M56 116H256V186H188V396H114V186H56Z" fill="#f5f5f2" />
                <path d="M214 210H278V116H352Q466 116 466 224Q466 334 352 334H290V396H214Z" fill="#e4ff1a" />
            </g>
            <path
                d="M300 62L150 284H242L200 452L372 216H270L330 62Z"
                transform="translate(364 225) scale(.43) translate(-261 -257)"
                fill="#0b0b0c"
                stroke="#0b0b0c"
                stroke-width="8"
                stroke-linejoin="round"
            />
        </g>
    </svg>
    <h1>Tu<span>Pique</span>Fit</h1>
</template>

<style scoped>
svg {
    width: 88px;
    margin: 0 auto 14px;
    border-radius: 22px;
}

h1 {
    margin-bottom: 24px;
    font-size: 54px;
    font-style: italic;
    font-weight: 800;
    line-height: 1;
    text-align: center;
}

span {
    color: var(--acento);
}
</style>

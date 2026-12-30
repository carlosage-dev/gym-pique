<template>
    <div>
        <svg viewBox="0 0 330 128" preserveAspectRatio="xMidYMid slice" aria-hidden="true" class="lienzo">
            <defs>
                <linearGradient id="ry-o" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stop-color="#FFF8D8" />
                    <stop offset="0.28" stop-color="#FFD866" />
                    <stop offset="0.55" stop-color="#C98A18" />
                    <stop offset="0.74" stop-color="#FFE595" />
                    <stop offset="1" stop-color="#A86C10" />
                </linearGradient>
                <linearGradient id="ry-h" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stop-color="#B47A12" />
                    <stop offset="0.25" stop-color="#FFE595" />
                    <stop offset="0.5" stop-color="#D99A1E" />
                    <stop offset="0.75" stop-color="#FFF3C0" />
                    <stop offset="1" stop-color="#A86C10" />
                </linearGradient>
                <linearGradient id="ry-t" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stop-color="#C21E45" />
                    <stop offset="1" stop-color="#5E0A20" />
                </linearGradient>
            </defs>
            <path d="M0 -5 C5 0 5 2 0 4 C-5 2 -5 0 0 -5 M0 4 C4 8 3 11 0 13 C-3 11 -4 8 0 4 M-2 4 C-7 -1 -10 3 -7 6 M2 4 C7 -1 10 3 7 6 M30 -5 C35 0 35 2 30 4 C25 2 25 0 30 -5 M30 4 C34 8 33 11 30 13 C27 11 26 8 30 4 M28 4 C23 -1 20 3 23 6 M32 4 C37 -1 40 3 37 6 M60 -5 C65 0 65 2 60 4 C55 2 55 0 60 -5 M60 4 C64 8 63 11 60 13 C57 11 56 8 60 4 M58 4 C53 -1 50 3 53 6 M62 4 C67 -1 70 3 67 6 M90 -5 C95 0 95 2 90 4 C85 2 85 0 90 -5 M90 4 C94 8 93 11 90 13 C87 11 86 8 90 4 M88 4 C83 -1 80 3 83 6 M92 4 C97 -1 100 3 97 6 M120 -5 C125 0 125 2 120 4 C115 2 115 0 120 -5 M120 4 C124 8 123 11 120 13 C117 11 116 8 120 4 M118 4 C113 -1 110 3 113 6 M122 4 C127 -1 130 3 127 6 M150 -5 C155 0 155 2 150 4 C145 2 145 0 150 -5 M150 4 C154 8 153 11 150 13 C147 11 146 8 150 4 M148 4 C143 -1 140 3 143 6 M152 4 C157 -1 160 3 157 6 M180 -5 C185 0 185 2 180 4 C175 2 175 0 180 -5 M180 4 C184 8 183 11 180 13 C177 11 176 8 180 4 M178 4 C173 -1 170 3 173 6 M182 4 C187 -1 190 3 187 6 M210 -5 C215 0 215 2 210 4 C205 2 205 0 210 -5 M210 4 C214 8 213 11 210 13 C207 11 206 8 210 4 M208 4 C203 -1 200 3 203 6 M212 4 C217 -1 220 3 217 6 M240 -5 C245 0 245 2 240 4 C235 2 235 0 240 -5 M240 4 C244 8 243 11 240 13 C237 11 236 8 240 4 M238 4 C233 -1 230 3 233 6 M242 4 C247 -1 250 3 247 6 M270 -5 C275 0 275 2 270 4 C265 2 265 0 270 -5 M270 4 C274 8 273 11 270 13 C267 11 266 8 270 4 M268 4 C263 -1 260 3 263 6 M272 4 C277 -1 280 3 277 6 M300 -5 C305 0 305 2 300 4 C295 2 295 0 300 -5 M300 4 C304 8 303 11 300 13 C297 11 296 8 300 4 M298 4 C293 -1 290 3 293 6 M302 4 C307 -1 310 3 307 6 M330 -5 C335 0 335 2 330 4 C325 2 325 0 330 -5 M330 4 C334 8 333 11 330 13 C327 11 326 8 330 4 M328 4 C323 -1 320 3 323 6 M332 4 C337 -1 340 3 337 6 M15 25 C20 30 20 32 15 34 C10 32 10 30 15 25 M15 34 C19 38 18 41 15 43 C12 41 11 38 15 34 M13 34 C8 29 5 33 8 36 M17 34 C22 29 25 33 22 36 M45 25 C50 30 50 32 45 34 C40 32 40 30 45 25 M45 34 C49 38 48 41 45 43 C42 41 41 38 45 34 M43 34 C38 29 35 33 38 36 M47 34 C52 29 55 33 52 36 M75 25 C80 30 80 32 75 34 C70 32 70 30 75 25 M75 34 C79 38 78 41 75 43 C72 41 71 38 75 34 M73 34 C68 29 65 33 68 36 M77 34 C82 29 85 33 82 36 M105 25 C110 30 110 32 105 34 C100 32 100 30 105 25 M105 34 C109 38 108 41 105 43 C102 41 101 38 105 34 M103 34 C98 29 95 33 98 36 M107 34 C112 29 115 33 112 36 M135 25 C140 30 140 32 135 34 C130 32 130 30 135 25 M135 34 C139 38 138 41 135 43 C132 41 131 38 135 34 M133 34 C128 29 125 33 128 36 M137 34 C142 29 145 33 142 36 M165 25 C170 30 170 32 165 34 C160 32 160 30 165 25 M165 34 C169 38 168 41 165 43 C162 41 161 38 165 34 M163 34 C158 29 155 33 158 36 M167 34 C172 29 175 33 172 36 M195 25 C200 30 200 32 195 34 C190 32 190 30 195 25 M195 34 C199 38 198 41 195 43 C192 41 191 38 195 34 M193 34 C188 29 185 33 188 36 M197 34 C202 29 205 33 202 36 M225 25 C230 30 230 32 225 34 C220 32 220 30 225 25 M225 34 C229 38 228 41 225 43 C222 41 221 38 225 34 M223 34 C218 29 215 33 218 36 M227 34 C232 29 235 33 232 36 M255 25 C260 30 260 32 255 34 C250 32 250 30 255 25 M255 34 C259 38 258 41 255 43 C252 41 251 38 255 34 M253 34 C248 29 245 33 248 36 M257 34 C262 29 265 33 262 36 M285 25 C290 30 290 32 285 34 C280 32 280 30 285 25 M285 34 C289 38 288 41 285 43 C282 41 281 38 285 34 M283 34 C278 29 275 33 278 36 M287 34 C292 29 295 33 292 36 M315 25 C320 30 320 32 315 34 C310 32 310 30 315 25 M315 34 C319 38 318 41 315 43 C312 41 311 38 315 34 M313 34 C308 29 305 33 308 36 M317 34 C322 29 325 33 322 36 M345 25 C350 30 350 32 345 34 C340 32 340 30 345 25 M345 34 C349 38 348 41 345 43 C342 41 341 38 345 34 M343 34 C338 29 335 33 338 36 M347 34 C352 29 355 33 352 36 M0 55 C5 60 5 62 0 64 C-5 62 -5 60 0 55 M0 64 C4 68 3 71 0 73 C-3 71 -4 68 0 64 M-2 64 C-7 59 -10 63 -7 66 M2 64 C7 59 10 63 7 66 M30 55 C35 60 35 62 30 64 C25 62 25 60 30 55 M30 64 C34 68 33 71 30 73 C27 71 26 68 30 64 M28 64 C23 59 20 63 23 66 M32 64 C37 59 40 63 37 66 M60 55 C65 60 65 62 60 64 C55 62 55 60 60 55 M60 64 C64 68 63 71 60 73 C57 71 56 68 60 64 M58 64 C53 59 50 63 53 66 M62 64 C67 59 70 63 67 66 M90 55 C95 60 95 62 90 64 C85 62 85 60 90 55 M90 64 C94 68 93 71 90 73 C87 71 86 68 90 64 M88 64 C83 59 80 63 83 66 M92 64 C97 59 100 63 97 66 M120 55 C125 60 125 62 120 64 C115 62 115 60 120 55 M120 64 C124 68 123 71 120 73 C117 71 116 68 120 64 M118 64 C113 59 110 63 113 66 M122 64 C127 59 130 63 127 66 M150 55 C155 60 155 62 150 64 C145 62 145 60 150 55 M150 64 C154 68 153 71 150 73 C147 71 146 68 150 64 M148 64 C143 59 140 63 143 66 M152 64 C157 59 160 63 157 66 M180 55 C185 60 185 62 180 64 C175 62 175 60 180 55 M180 64 C184 68 183 71 180 73 C177 71 176 68 180 64 M178 64 C173 59 170 63 173 66 M182 64 C187 59 190 63 187 66 M210 55 C215 60 215 62 210 64 C205 62 205 60 210 55 M210 64 C214 68 213 71 210 73 C207 71 206 68 210 64 M208 64 C203 59 200 63 203 66 M212 64 C217 59 220 63 217 66 M240 55 C245 60 245 62 240 64 C235 62 235 60 240 55 M240 64 C244 68 243 71 240 73 C237 71 236 68 240 64 M238 64 C233 59 230 63 233 66 M242 64 C247 59 250 63 247 66 M270 55 C275 60 275 62 270 64 C265 62 265 60 270 55 M270 64 C274 68 273 71 270 73 C267 71 266 68 270 64 M268 64 C263 59 260 63 263 66 M272 64 C277 59 280 63 277 66 M300 55 C305 60 305 62 300 64 C295 62 295 60 300 55 M300 64 C304 68 303 71 300 73 C297 71 296 68 300 64 M298 64 C293 59 290 63 293 66 M302 64 C307 59 310 63 307 66 M330 55 C335 60 335 62 330 64 C325 62 325 60 330 55 M330 64 C334 68 333 71 330 73 C327 71 326 68 330 64 M328 64 C323 59 320 63 323 66 M332 64 C337 59 340 63 337 66 M15 85 C20 90 20 92 15 94 C10 92 10 90 15 85 M15 94 C19 98 18 101 15 103 C12 101 11 98 15 94 M13 94 C8 89 5 93 8 96 M17 94 C22 89 25 93 22 96 M45 85 C50 90 50 92 45 94 C40 92 40 90 45 85 M45 94 C49 98 48 101 45 103 C42 101 41 98 45 94 M43 94 C38 89 35 93 38 96 M47 94 C52 89 55 93 52 96 M75 85 C80 90 80 92 75 94 C70 92 70 90 75 85 M75 94 C79 98 78 101 75 103 C72 101 71 98 75 94 M73 94 C68 89 65 93 68 96 M77 94 C82 89 85 93 82 96 M105 85 C110 90 110 92 105 94 C100 92 100 90 105 85 M105 94 C109 98 108 101 105 103 C102 101 101 98 105 94 M103 94 C98 89 95 93 98 96 M107 94 C112 89 115 93 112 96 M135 85 C140 90 140 92 135 94 C130 92 130 90 135 85 M135 94 C139 98 138 101 135 103 C132 101 131 98 135 94 M133 94 C128 89 125 93 128 96 M137 94 C142 89 145 93 142 96 M165 85 C170 90 170 92 165 94 C160 92 160 90 165 85 M165 94 C169 98 168 101 165 103 C162 101 161 98 165 94 M163 94 C158 89 155 93 158 96 M167 94 C172 89 175 93 172 96 M195 85 C200 90 200 92 195 94 C190 92 190 90 195 85 M195 94 C199 98 198 101 195 103 C192 101 191 98 195 94 M193 94 C188 89 185 93 188 96 M197 94 C202 89 205 93 202 96 M225 85 C230 90 230 92 225 94 C220 92 220 90 225 85 M225 94 C229 98 228 101 225 103 C222 101 221 98 225 94 M223 94 C218 89 215 93 218 96 M227 94 C232 89 235 93 232 96 M255 85 C260 90 260 92 255 94 C250 92 250 90 255 85 M255 94 C259 98 258 101 255 103 C252 101 251 98 255 94 M253 94 C248 89 245 93 248 96 M257 94 C262 89 265 93 262 96 M285 85 C290 90 290 92 285 94 C280 92 280 90 285 85 M285 94 C289 98 288 101 285 103 C282 101 281 98 285 94 M283 94 C278 89 275 93 278 96 M287 94 C292 89 295 93 292 96 M315 85 C320 90 320 92 315 94 C310 92 310 90 315 85 M315 94 C319 98 318 101 315 103 C312 101 311 98 315 94 M313 94 C308 89 305 93 308 96 M317 94 C322 89 325 93 322 96 M345 85 C350 90 350 92 345 94 C340 92 340 90 345 85 M345 94 C349 98 348 101 345 103 C342 101 341 98 345 94 M343 94 C338 89 335 93 338 96 M347 94 C352 89 355 93 352 96 M0 115 C5 120 5 122 0 124 C-5 122 -5 120 0 115 M0 124 C4 128 3 131 0 133 C-3 131 -4 128 0 124 M-2 124 C-7 119 -10 123 -7 126 M2 124 C7 119 10 123 7 126 M30 115 C35 120 35 122 30 124 C25 122 25 120 30 115 M30 124 C34 128 33 131 30 133 C27 131 26 128 30 124 M28 124 C23 119 20 123 23 126 M32 124 C37 119 40 123 37 126 M60 115 C65 120 65 122 60 124 C55 122 55 120 60 115 M60 124 C64 128 63 131 60 133 C57 131 56 128 60 124 M58 124 C53 119 50 123 53 126 M62 124 C67 119 70 123 67 126 M90 115 C95 120 95 122 90 124 C85 122 85 120 90 115 M90 124 C94 128 93 131 90 133 C87 131 86 128 90 124 M88 124 C83 119 80 123 83 126 M92 124 C97 119 100 123 97 126 M120 115 C125 120 125 122 120 124 C115 122 115 120 120 115 M120 124 C124 128 123 131 120 133 C117 131 116 128 120 124 M118 124 C113 119 110 123 113 126 M122 124 C127 119 130 123 127 126 M150 115 C155 120 155 122 150 124 C145 122 145 120 150 115 M150 124 C154 128 153 131 150 133 C147 131 146 128 150 124 M148 124 C143 119 140 123 143 126 M152 124 C157 119 160 123 157 126 M180 115 C185 120 185 122 180 124 C175 122 175 120 180 115 M180 124 C184 128 183 131 180 133 C177 131 176 128 180 124 M178 124 C173 119 170 123 173 126 M182 124 C187 119 190 123 187 126 M210 115 C215 120 215 122 210 124 C205 122 205 120 210 115 M210 124 C214 128 213 131 210 133 C207 131 206 128 210 124 M208 124 C203 119 200 123 203 126 M212 124 C217 119 220 123 217 126 M240 115 C245 120 245 122 240 124 C235 122 235 120 240 115 M240 124 C244 128 243 131 240 133 C237 131 236 128 240 124 M238 124 C233 119 230 123 233 126 M242 124 C247 119 250 123 247 126 M270 115 C275 120 275 122 270 124 C265 122 265 120 270 115 M270 124 C274 128 273 131 270 133 C267 131 266 128 270 124 M268 124 C263 119 260 123 263 126 M272 124 C277 119 280 123 277 126 M300 115 C305 120 305 122 300 124 C295 122 295 120 300 115 M300 124 C304 128 303 131 300 133 C297 131 296 128 300 124 M298 124 C293 119 290 123 293 126 M302 124 C307 119 310 123 307 126 M330 115 C335 120 335 122 330 124 C325 122 325 120 330 115 M330 124 C334 128 333 131 330 133 C327 131 326 128 330 124 M328 124 C323 119 320 123 323 126 M332 124 C337 119 340 123 337 126 " fill="none" stroke="#8A2A48" stroke-width="0.9" opacity="0.32" />
            <g transform="translate(251 58)">
                <g class="ry-ra">
                    <path d="M0 0 L189.2 -17.1 L189.2 17.1 Z" fill="#FFD45E" opacity="0.16" />
                    <path d="M0 0 L177.9 66.7 L163.1 97.5 Z" fill="#FFD45E" opacity="0.16" />
                    <path d="M0 0 L131.3 137.3 L104.6 158.6 Z" fill="#FFD45E" opacity="0.16" />
                    <path d="M0 0 L58.8 180.7 L25.5 188.3 Z" fill="#FFD45E" opacity="0.16" />
                    <path d="M0 0 L-25.5 188.3 L-58.8 180.7 Z" fill="#FFD45E" opacity="0.16" />
                    <path d="M0 0 L-104.6 158.6 L-131.3 137.3 Z" fill="#FFD45E" opacity="0.16" />
                    <path d="M0 0 L-163.1 97.5 L-177.9 66.7 Z" fill="#FFD45E" opacity="0.16" />
                    <path d="M0 0 L-189.2 17.1 L-189.2 -17.1 Z" fill="#FFD45E" opacity="0.16" />
                    <path d="M0 0 L-177.9 -66.7 L-163.1 -97.5 Z" fill="#FFD45E" opacity="0.16" />
                    <path d="M0 0 L-131.3 -137.3 L-104.6 -158.6 Z" fill="#FFD45E" opacity="0.16" />
                    <path d="M0 0 L-58.8 -180.7 L-25.5 -188.3 Z" fill="#FFD45E" opacity="0.16" />
                    <path d="M0 0 L25.5 -188.3 L58.8 -180.7 Z" fill="#FFD45E" opacity="0.16" />
                    <path d="M0 0 L104.6 -158.6 L131.3 -137.3 Z" fill="#FFD45E" opacity="0.16" />
                    <path d="M0 0 L163.1 -97.5 L177.9 -66.7 Z" fill="#FFD45E" opacity="0.16" />
                </g>
            </g>
            <g transform="translate(251 62)">
                <g transform="translate(0 0) rotate(-38)">
                    <rect x="-66" y="-2.2" width="126" height="4.4" rx="2" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".8" />
                    <rect x="-50" y="-3.6" width="5" height="7.2" rx="1.4" fill="url(#ry-h) #E9B23C" stroke="#7A4E0C" stroke-width=".7" />
                    <rect x="-10" y="-3.6" width="5" height="7.2" rx="1.4" fill="url(#ry-h) #E9B23C" stroke="#7A4E0C" stroke-width=".7" />
                    <rect x="30" y="-3.6" width="5" height="7.2" rx="1.4" fill="url(#ry-h) #E9B23C" stroke="#7A4E0C" stroke-width=".7" />
                    <rect x="52" y="-3.6" width="5" height="7.2" rx="1.4" fill="url(#ry-h) #E9B23C" stroke="#7A4E0C" stroke-width=".7" />
                    <circle cx="68" cy="0" r="8" fill="#7A4E0C" />
                    <circle cx="68" cy="0" r="7" fill="url(#ry-o) #F2C14E" />
                    <circle cx="68" cy="0" r="3.6" fill="#E0244F" />
                    <path d="M76 0 L84 0 M80 -4 L80 4" fill="none" stroke="#FFD45E" stroke-width="2.4" />
                    <circle cx="-68" cy="0" r="3.8" fill="url(#ry-o) #F2C14E" />
                </g>
            </g>
            <g transform="translate(251 62) scale(-1 1)">
                <g transform="translate(0 0) rotate(-38)">
                    <rect x="-66" y="-2.2" width="126" height="4.4" rx="2" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".8" />
                    <rect x="-50" y="-3.6" width="5" height="7.2" rx="1.4" fill="url(#ry-h) #E9B23C" stroke="#7A4E0C" stroke-width=".7" />
                    <rect x="-10" y="-3.6" width="5" height="7.2" rx="1.4" fill="url(#ry-h) #E9B23C" stroke="#7A4E0C" stroke-width=".7" />
                    <rect x="30" y="-3.6" width="5" height="7.2" rx="1.4" fill="url(#ry-h) #E9B23C" stroke="#7A4E0C" stroke-width=".7" />
                    <rect x="52" y="-3.6" width="5" height="7.2" rx="1.4" fill="url(#ry-h) #E9B23C" stroke="#7A4E0C" stroke-width=".7" />
                    <circle cx="68" cy="0" r="8" fill="#7A4E0C" />
                    <circle cx="68" cy="0" r="7" fill="url(#ry-o) #F2C14E" />
                    <circle cx="68" cy="0" r="3.6" fill="#E0244F" />
                    <path d="M76 0 L84 0 M80 -4 L80 4" fill="none" stroke="#FFD45E" stroke-width="2.4" />
                    <circle cx="-68" cy="0" r="3.8" fill="url(#ry-o) #F2C14E" />
                </g>
            </g>
            <g transform="translate(251 60)">
                <g class="ry-co">
                    <g transform="scale(.86)">
                        <g style="filter: blur(16px); opacity: .5">
                            <ellipse cx="0" cy="8" rx="58" ry="40" fill="#FFC93C" />
                        </g>
                        <path d="M-41 22 C-47 -10 -22 -20 0 -20 C22 -20 47 -10 41 22 Z" fill="url(#ry-t) #8E1530" />
                        <path d="M-26 20 C-29 -4 -14 -16 0 -19 M26 20 C29 -4 14 -16 0 -19 M0 -19 L0 22" fill="none" stroke="#7A1230" stroke-width="1.2" />
                        <g>
                            <path d="M-45 22 L-55 -13 L-31 3 L-26 -26 L-9 -1 L0 -37 L9 -1 L26 -26 L31 3 L55 -13 L45 22 C30 30 -30 30 -45 22 Z" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width="2" style="stroke-linejoin: round" />
                            <path d="M-41 18 L-48 -5 L-29 9 L-23 -15 L-8 6 L0 -25 L8 6 L23 -15 L29 9 L48 -5 L41 18" fill="none" stroke="#FFF6CF" stroke-width="1.1" opacity="0.85" />
                        </g>
                        <circle cx="-55" cy="-16" r="5" fill="#7A4E0C" />
                        <circle cx="-55" cy="-16" r="4.2" fill="url(#ry-o) #F2C14E" />
                        <circle cx="-56.5" cy="-17.8" r="1.4" fill="#FFFFFF" />
                        <circle cx="-26" cy="-29" r="5" fill="#7A4E0C" />
                        <circle cx="-26" cy="-29" r="4.2" fill="url(#ry-o) #F2C14E" />
                        <circle cx="-27.5" cy="-30.8" r="1.4" fill="#FFFFFF" />
                        <circle cx="26" cy="-29" r="5" fill="#7A4E0C" />
                        <circle cx="26" cy="-29" r="4.2" fill="url(#ry-o) #F2C14E" />
                        <circle cx="24.5" cy="-30.8" r="1.4" fill="#FFFFFF" />
                        <circle cx="55" cy="-16" r="5" fill="#7A4E0C" />
                        <circle cx="55" cy="-16" r="4.2" fill="url(#ry-o) #F2C14E" />
                        <circle cx="53.5" cy="-17.8" r="1.4" fill="#FFFFFF" />
                        <circle cx="0" cy="-41" r="6.4" fill="#7A4E0C" />
                        <circle cx="0" cy="-41" r="5.6" fill="url(#ry-o) #F2C14E" />
                        <circle cx="-1.8" cy="-43" r="1.6" fill="#FFFFFF" />
                        <path d="M0 -47 L0 -56 M-4 -52 L4 -52" fill="none" stroke="#FFD45E" stroke-width="2.6" />
                        <g>
                            <ellipse cx="0" cy="-6" rx="4" ry="6" fill="#E0244F" stroke="#FFF6CF" stroke-width="1" />
                            <path d="M-2.4 -6.6 L-0.4 -10.2 L2 -8.7 L0 -6.3 Z" fill="#FF9DB4" opacity="0.85" />
                        </g>
                        <g>
                            <ellipse cx="-23" cy="2" rx="3" ry="4.4" fill="#2D7CFF" stroke="#FFF6CF" stroke-width="1" />
                            <path d="M-24.8 1.6 L-23.3 -1.1 L-21.5 0 L-23 1.8 Z" fill="#B8D6FF" opacity="0.85" />
                        </g>
                        <g>
                            <ellipse cx="23" cy="2" rx="3" ry="4.4" fill="#2D7CFF" stroke="#FFF6CF" stroke-width="1" />
                            <path d="M21.2 1.6 L22.7 -1.1 L24.5 0 L23 1.8 Z" fill="#B8D6FF" opacity="0.85" />
                        </g>
                        <g>
                            <ellipse cx="-42" cy="8" rx="2.4" ry="3.4" fill="#1FBF75" stroke="#FFF6CF" stroke-width="1" />
                            <path d="M-43.4 7.7 L-42.2 5.6 L-40.8 6.5 L-42 7.8 Z" fill="#B6FFD9" opacity="0.85" />
                        </g>
                        <g>
                            <ellipse cx="42" cy="8" rx="2.4" ry="3.4" fill="#1FBF75" stroke="#FFF6CF" stroke-width="1" />
                            <path d="M40.6 7.7 L41.8 5.6 L43.2 6.5 L42 7.8 Z" fill="#B6FFD9" opacity="0.85" />
                        </g>
                        <path d="M-46 21 C-30 30 30 30 46 21 L44 34 C28 43 -28 43 -44 34 Z" fill="url(#ry-h) #E9B23C" stroke="#7A4E0C" stroke-width="1.6" />
                        <path d="M-44 24 C-28 32.4 28 32.4 44 24 M-43 31.4 C-28 40 28 40 43 31.4" fill="none" stroke="#FFF6CF" stroke-width="0.9" opacity="0.8" />
                        <g>
                            <ellipse cx="0" cy="34.6" rx="6" ry="4" fill="#E0244F" stroke="#FFF6CF" stroke-width="1" />
                            <path d="M-3.6 34.2 L-0.6 31.8 L3 32.8 L0 34.4 Z" fill="#FF9DB4" opacity="0.85" />
                        </g>
                        <g>
                            <ellipse cx="-18" cy="33" rx="4" ry="3.2" fill="#1FBF75" stroke="#FFF6CF" stroke-width="1" />
                            <path d="M-20.4 32.7 L-18.4 30.8 L-16 31.6 L-18 32.8 Z" fill="#B6FFD9" opacity="0.85" />
                        </g>
                        <g>
                            <ellipse cx="18" cy="33" rx="4" ry="3.2" fill="#1FBF75" stroke="#FFF6CF" stroke-width="1" />
                            <path d="M15.6 32.7 L17.6 30.8 L20 31.6 L18 32.8 Z" fill="#B6FFD9" opacity="0.85" />
                        </g>
                        <g>
                            <ellipse cx="-33" cy="29.6" rx="3.4" ry="2.9" fill="#2D7CFF" stroke="#FFF6CF" stroke-width="1" />
                            <path d="M-35 29.3 L-33.3 27.6 L-31.3 28.3 L-33 29.5 Z" fill="#B8D6FF" opacity="0.85" />
                        </g>
                        <g>
                            <ellipse cx="33" cy="29.6" rx="3.4" ry="2.9" fill="#2D7CFF" stroke="#FFF6CF" stroke-width="1" />
                            <path d="M31 29.3 L32.7 27.6 L34.7 28.3 L33 29.5 Z" fill="#B8D6FF" opacity="0.85" />
                        </g>
                        <circle cx="-10" cy="34.6" r="1.5" fill="#FFFDF4" />
                        <circle cx="10" cy="34.6" r="1.5" fill="#FFFDF4" />
                        <circle cx="-26" cy="31.6" r="1.5" fill="#FFFDF4" />
                        <circle cx="26" cy="31.6" r="1.5" fill="#FFFDF4" />
                        <circle cx="-39" cy="27.4" r="1.5" fill="#FFFDF4" />
                        <circle cx="39" cy="27.4" r="1.5" fill="#FFFDF4" />
                        <path d="M-46 35 C-30 45 30 45 46 35 C50 38 49 45 45 46 C29 54 -29 54 -45 46 C-49 45 -50 38 -46 35 Z" fill="#FFFBF0" stroke="#D8CDB4" stroke-width="1" />
                        <path d="M-38 42.1 l-1.2 4 M-38 42.1 l1.4 4" fill="none" stroke="#2A0914" stroke-width="1.4" />
                        <path d="M-25 43.8 l-1.2 4 M-25 43.8 l1.4 4" fill="none" stroke="#2A0914" stroke-width="1.4" />
                        <path d="M-12 44.9 l-1.2 4 M-12 44.9 l1.4 4" fill="none" stroke="#2A0914" stroke-width="1.4" />
                        <path d="M0 45.2 l-1.2 4 M0 45.2 l1.4 4" fill="none" stroke="#2A0914" stroke-width="1.4" />
                        <path d="M12 44.9 l-1.2 4 M12 44.9 l1.4 4" fill="none" stroke="#2A0914" stroke-width="1.4" />
                        <path d="M25 43.8 l-1.2 4 M25 43.8 l1.4 4" fill="none" stroke="#2A0914" stroke-width="1.4" />
                        <path d="M38 42.1 l-1.2 4 M38 42.1 l1.4 4" fill="none" stroke="#2A0914" stroke-width="1.4" />
                    </g>
                </g>
            </g>
            <g class="ry-ca" style="--x: 162.9px; animation-duration: 4.3s; animation-delay: -0.96s">
                <g class="ry-gi" style="animation-duration: 1.1s; animation-delay: -0.52s">
                    <circle cx="0" cy="0" r="3.6" fill="#8A5A0E" />
                    <circle cx="0" cy="0" r="2.9" fill="url(#ry-o) #F2C14E" />
                    <circle cx="0" cy="0" r="2.2" fill="none" stroke="#A86C10" stroke-width="0.9" />
                </g>
            </g>
            <g class="ry-ca" style="--x: 259.5px; animation-duration: 4.8s; animation-delay: -2.25s">
                <g class="ry-gi" style="animation-duration: 1s; animation-delay: -0.70s">
                    <circle cx="0" cy="0" r="3.9" fill="#8A5A0E" />
                    <circle cx="0" cy="0" r="3.2" fill="url(#ry-o) #F2C14E" />
                    <circle cx="0" cy="0" r="2.4" fill="none" stroke="#A86C10" stroke-width="0.9" />
                </g>
            </g>
            <g class="ry-ca" style="--x: 241.6px; animation-duration: 4.3s; animation-delay: -2.37s">
                <g class="ry-gi" style="animation-duration: 1s; animation-delay: -0.50s">
                    <circle cx="0" cy="0" r="4" fill="#8A5A0E" />
                    <circle cx="0" cy="0" r="3.3" fill="url(#ry-o) #F2C14E" />
                    <circle cx="0" cy="0" r="2.4" fill="none" stroke="#A86C10" stroke-width="0.9" />
                </g>
            </g>
            <g class="ry-ca" style="--x: 178.1px; animation-duration: 5.4s; animation-delay: -4.13s">
                <g class="ry-gi" style="animation-duration: 0.7s; animation-delay: -0.26s">
                    <circle cx="0" cy="0" r="4" fill="#8A5A0E" />
                    <circle cx="0" cy="0" r="3.3" fill="url(#ry-o) #F2C14E" />
                    <circle cx="0" cy="0" r="2.4" fill="none" stroke="#A86C10" stroke-width="0.9" />
                </g>
            </g>
            <g class="ry-ca" style="--x: 274.7px; animation-duration: 3.5s; animation-delay: -1.34s">
                <g class="ry-gi" style="animation-duration: 1s; animation-delay: -0.75s">
                    <circle cx="0" cy="0" r="4.5" fill="#8A5A0E" />
                    <circle cx="0" cy="0" r="3.8" fill="url(#ry-o) #F2C14E" />
                    <circle cx="0" cy="0" r="2.7" fill="none" stroke="#A86C10" stroke-width="0.9" />
                </g>
            </g>
            <g class="ry-ca" style="--x: 217.6px; animation-duration: 3.1s; animation-delay: -2.36s">
                <g class="ry-gi" style="animation-duration: 1s; animation-delay: -0.70s">
                    <circle cx="0" cy="0" r="4.5" fill="#8A5A0E" />
                    <circle cx="0" cy="0" r="3.8" fill="url(#ry-o) #F2C14E" />
                    <circle cx="0" cy="0" r="2.7" fill="none" stroke="#A86C10" stroke-width="0.9" />
                </g>
            </g>
            <g class="ry-ca" style="--x: 245.3px; animation-duration: 5.4s; animation-delay: -0.49s">
                <g class="ry-gi" style="animation-duration: 1.2s; animation-delay: -0.61s">
                    <circle cx="0" cy="0" r="4.5" fill="#8A5A0E" />
                    <circle cx="0" cy="0" r="3.8" fill="url(#ry-o) #F2C14E" />
                    <circle cx="0" cy="0" r="2.7" fill="none" stroke="#A86C10" stroke-width="0.9" />
                </g>
            </g>
            <g class="ry-ca" style="--x: 226.6px; animation-duration: 3.1s; animation-delay: -2.68s">
                <g class="ry-gi" style="animation-duration: 1.2s; animation-delay: -0.84s">
                    <circle cx="0" cy="0" r="5.5" fill="#8A5A0E" />
                    <circle cx="0" cy="0" r="4.8" fill="url(#ry-o) #F2C14E" />
                    <circle cx="0" cy="0" r="3.3" fill="none" stroke="#A86C10" stroke-width="0.9" />
                </g>
            </g>
            <g class="ry-ca" style="--x: 279.3px; animation-duration: 4.6s; animation-delay: -4.25s">
                <g class="ry-gi" style="animation-duration: 1.2s; animation-delay: -0.22s">
                    <circle cx="0" cy="0" r="3.9" fill="#8A5A0E" />
                    <circle cx="0" cy="0" r="3.2" fill="url(#ry-o) #F2C14E" />
                    <circle cx="0" cy="0" r="2.3" fill="none" stroke="#A86C10" stroke-width="0.9" />
                </g>
            </g>
            <g class="ry-ca" style="--x: 204.7px; animation-duration: 3.1s; animation-delay: -2.70s">
                <g class="ry-gi" style="animation-duration: 1.2s; animation-delay: -0.43s">
                    <circle cx="0" cy="0" r="3.8" fill="#8A5A0E" />
                    <circle cx="0" cy="0" r="3.1" fill="url(#ry-o) #F2C14E" />
                    <circle cx="0" cy="0" r="2.3" fill="none" stroke="#A86C10" stroke-width="0.9" />
                </g>
            </g>
            <g class="ry-ca" style="--x: 212.6px; animation-duration: 3.6s; animation-delay: -1.74s">
                <g class="ry-gi" style="animation-duration: 0.8s; animation-delay: -0.54s">
                    <circle cx="0" cy="0" r="3.5" fill="#8A5A0E" />
                    <circle cx="0" cy="0" r="2.8" fill="url(#ry-o) #F2C14E" />
                    <circle cx="0" cy="0" r="2.1" fill="none" stroke="#A86C10" stroke-width="0.9" />
                </g>
            </g>
            <g class="ry-ca" style="--x: 278.1px; animation-duration: 5.3s; animation-delay: -2.03s">
                <g class="ry-gi" style="animation-duration: 1s; animation-delay: -0.82s">
                    <circle cx="0" cy="0" r="4.6" fill="#8A5A0E" />
                    <circle cx="0" cy="0" r="3.9" fill="url(#ry-o) #F2C14E" />
                    <circle cx="0" cy="0" r="2.8" fill="none" stroke="#A86C10" stroke-width="0.9" />
                </g>
            </g>
            <g class="ry-ca" style="--x: 222.7px; animation-duration: 3.8s; animation-delay: -3.79s">
                <g class="ry-gi" style="animation-duration: 0.7s; animation-delay: -0.75s">
                    <circle cx="0" cy="0" r="5.4" fill="#8A5A0E" />
                    <circle cx="0" cy="0" r="4.7" fill="url(#ry-o) #F2C14E" />
                    <circle cx="0" cy="0" r="3.2" fill="none" stroke="#A86C10" stroke-width="0.9" />
                </g>
            </g>
            <g class="ry-ca" style="--x: 55.4px; animation-duration: 4.8s; animation-delay: -1.42s">
                <g class="ry-gi" style="animation-duration: 1.2s; animation-delay: -0.03s">
                    <circle cx="0" cy="0" r="3.3" fill="#8A5A0E" />
                    <circle cx="0" cy="0" r="2.6" fill="url(#ry-o) #F2C14E" />
                    <circle cx="0" cy="0" r="2" fill="none" stroke="#A86C10" stroke-width="0.9" />
                </g>
            </g>
            <g class="ry-ca" style="--x: 131.1px; animation-duration: 4.3s; animation-delay: -1.22s">
                <g class="ry-gi" style="animation-duration: 0.9s; animation-delay: -0.33s">
                    <circle cx="0" cy="0" r="3.3" fill="#8A5A0E" />
                    <circle cx="0" cy="0" r="2.6" fill="url(#ry-o) #F2C14E" />
                    <circle cx="0" cy="0" r="2" fill="none" stroke="#A86C10" stroke-width="0.9" />
                </g>
            </g>
            <g class="ry-ca" style="--x: 91.2px; animation-duration: 3.3s; animation-delay: -1.25s">
                <g class="ry-gi" style="animation-duration: 1s; animation-delay: -0.28s">
                    <circle cx="0" cy="0" r="3" fill="#8A5A0E" />
                    <circle cx="0" cy="0" r="2.3" fill="url(#ry-o) #F2C14E" />
                    <circle cx="0" cy="0" r="1.8" fill="none" stroke="#A86C10" stroke-width="0.9" />
                </g>
            </g>
            <g class="ry-ca" style="--x: 139.8px; animation-duration: 3.5s; animation-delay: -1.83s">
                <g class="ry-gi" style="animation-duration: 1.1s; animation-delay: -0.31s">
                    <circle cx="0" cy="0" r="3.5" fill="#8A5A0E" />
                    <circle cx="0" cy="0" r="2.8" fill="url(#ry-o) #F2C14E" />
                    <circle cx="0" cy="0" r="2.1" fill="none" stroke="#A86C10" stroke-width="0.9" />
                </g>
            </g>
            <g class="ry-ca" style="--x: 52.2px; animation-duration: 4.9s; animation-delay: -0.76s">
                <g class="ry-gi" style="animation-duration: 0.8s; animation-delay: -0.98s">
                    <circle cx="0" cy="0" r="3" fill="#8A5A0E" />
                    <circle cx="0" cy="0" r="2.3" fill="url(#ry-o) #F2C14E" />
                    <circle cx="0" cy="0" r="1.8" fill="none" stroke="#A86C10" stroke-width="0.9" />
                </g>
            </g>
            <ellipse cx="180.1" cy="120.3" rx="8.536791638918203" ry="3.6" fill="#8A5A0E" />
            <ellipse cx="180.1" cy="117.9" rx="8.536791638918203" ry="3.6" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="180.1" cy="117.9" rx="5.3" ry="2.1" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="191.2" cy="120.1" rx="8.126751786949459" ry="3.4" fill="#8A5A0E" />
            <ellipse cx="191.2" cy="117.7" rx="8.126751786949459" ry="3.4" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="191.2" cy="117.7" rx="5" ry="2" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="205.1" cy="118.3" rx="7.043098846064843" ry="3" fill="#8A5A0E" />
            <ellipse cx="205.1" cy="115.9" rx="7.043098846064843" ry="3" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="205.1" cy="115.9" rx="4.4" ry="1.8" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="215.9" cy="120.1" rx="7.403814028021155" ry="3.1" fill="#8A5A0E" />
            <ellipse cx="215.9" cy="117.7" rx="7.403814028021155" ry="3.1" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="215.9" cy="117.7" rx="4.6" ry="1.9" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="228.7" cy="118.9" rx="8.354124494605479" ry="3.5" fill="#8A5A0E" />
            <ellipse cx="228.7" cy="116.5" rx="8.354124494605479" ry="3.5" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="228.7" cy="116.5" rx="5.2" ry="2.1" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="243" cy="119.1" rx="8.597515208139233" ry="3.6" fill="#8A5A0E" />
            <ellipse cx="243" cy="116.7" rx="8.597515208139233" ry="3.6" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="243" cy="116.7" rx="5.3" ry="2.1" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="250.9" cy="120.3" rx="8.400506403405249" ry="3.5" fill="#8A5A0E" />
            <ellipse cx="250.9" cy="117.9" rx="8.400506403405249" ry="3.5" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="250.9" cy="117.9" rx="5.2" ry="2.1" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="263.5" cy="120" rx="7.894226989767479" ry="3.3" fill="#8A5A0E" />
            <ellipse cx="263.5" cy="117.6" rx="7.894226989767479" ry="3.3" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="263.5" cy="117.6" rx="4.9" ry="2" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="279.5" cy="118.6" rx="7.8639413609921975" ry="3.3" fill="#8A5A0E" />
            <ellipse cx="279.5" cy="116.2" rx="7.8639413609921975" ry="3.3" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="279.5" cy="116.2" rx="4.9" ry="2" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="291.3" cy="119.8" rx="7.49471924793332" ry="3.1" fill="#8A5A0E" />
            <ellipse cx="291.3" cy="117.4" rx="7.49471924793332" ry="3.1" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="291.3" cy="117.4" rx="4.6" ry="1.9" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="299.7" cy="120.6" rx="7.758557553770248" ry="3.3" fill="#8A5A0E" />
            <ellipse cx="299.7" cy="118.2" rx="7.758557553770248" ry="3.3" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="299.7" cy="118.2" rx="4.8" ry="1.9" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="316.2" cy="118.4" rx="8.299526803596901" ry="3.5" fill="#8A5A0E" />
            <ellipse cx="316.2" cy="116" rx="8.299526803596901" ry="3.5" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="316.2" cy="116" rx="5.1" ry="2.1" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="327.5" cy="120.6" rx="7.028534906301284" ry="3" fill="#8A5A0E" />
            <ellipse cx="327.5" cy="118.2" rx="7.028534906301284" ry="3" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="327.5" cy="118.2" rx="4.4" ry="1.8" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="191.4" cy="112.7" rx="8.203255733715142" ry="3.4" fill="#8A5A0E" />
            <ellipse cx="191.4" cy="110.3" rx="8.203255733715142" ry="3.4" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="191.4" cy="110.3" rx="5.1" ry="2.1" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="205.7" cy="115.3" rx="7.599726421595536" ry="3.2" fill="#8A5A0E" />
            <ellipse cx="205.7" cy="112.9" rx="7.599726421595536" ry="3.2" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="205.7" cy="112.9" rx="4.7" ry="1.9" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="222.2" cy="115" rx="7.382314504588718" ry="3.1" fill="#8A5A0E" />
            <ellipse cx="222.2" cy="112.6" rx="7.382314504588718" ry="3.1" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="222.2" cy="112.6" rx="4.6" ry="1.8" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="235.6" cy="115.3" rx="7.84306843229969" ry="3.3" fill="#8A5A0E" />
            <ellipse cx="235.6" cy="112.9" rx="7.84306843229969" ry="3.3" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="235.6" cy="112.9" rx="4.9" ry="2" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="249.1" cy="113.3" rx="8.258351508086736" ry="3.5" fill="#8A5A0E" />
            <ellipse cx="249.1" cy="110.9" rx="8.258351508086736" ry="3.5" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="249.1" cy="110.9" rx="5.1" ry="2.1" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="262.7" cy="114.3" rx="7.8888742868081625" ry="3.3" fill="#8A5A0E" />
            <ellipse cx="262.7" cy="111.9" rx="7.8888742868081625" ry="3.3" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="262.7" cy="111.9" rx="4.9" ry="2" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="278.9" cy="113" rx="8.053704217763046" ry="3.4" fill="#8A5A0E" />
            <ellipse cx="278.9" cy="110.6" rx="8.053704217763046" ry="3.4" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="278.9" cy="110.6" rx="5" ry="2" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="295.1" cy="113.5" rx="7.5313171040310065" ry="3.2" fill="#8A5A0E" />
            <ellipse cx="295.1" cy="111.1" rx="7.5313171040310065" ry="3.2" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="295.1" cy="111.1" rx="4.7" ry="1.9" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="309.5" cy="114.2" rx="7.436124340714354" ry="3.1" fill="#8A5A0E" />
            <ellipse cx="309.5" cy="111.8" rx="7.436124340714354" ry="3.1" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="309.5" cy="111.8" rx="4.6" ry="1.9" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="319.6" cy="114.7" rx="7.556806397667112" ry="3.2" fill="#8A5A0E" />
            <ellipse cx="319.6" cy="112.3" rx="7.556806397667112" ry="3.2" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="319.6" cy="112.3" rx="4.7" ry="1.9" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="205.8" cy="107.8" rx="8.012963188337753" ry="3.4" fill="#8A5A0E" />
            <ellipse cx="205.8" cy="105.4" rx="8.012963188337753" ry="3.4" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="205.8" cy="105.4" rx="5" ry="2" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="225.1" cy="107.9" rx="7.120047709324301" ry="3" fill="#8A5A0E" />
            <ellipse cx="225.1" cy="105.5" rx="7.120047709324301" ry="3" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="225.1" cy="105.5" rx="4.4" ry="1.8" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="244.3" cy="109.5" rx="7.033058221591202" ry="3" fill="#8A5A0E" />
            <ellipse cx="244.3" cy="107.1" rx="7.033058221591202" ry="3" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="244.3" cy="107.1" rx="4.4" ry="1.8" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="260.3" cy="108.9" rx="7.644820397912129" ry="3.2" fill="#8A5A0E" />
            <ellipse cx="260.3" cy="106.5" rx="7.644820397912129" ry="3.2" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="260.3" cy="106.5" rx="4.7" ry="1.9" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="279.1" cy="109.7" rx="7.944234500127483" ry="3.3" fill="#8A5A0E" />
            <ellipse cx="279.1" cy="107.3" rx="7.944234500127483" ry="3.3" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="279.1" cy="107.3" rx="4.9" ry="2" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="295.5" cy="107.5" rx="7.402269541751131" ry="3.1" fill="#8A5A0E" />
            <ellipse cx="295.5" cy="105.1" rx="7.402269541751131" ry="3.1" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="295.5" cy="105.1" rx="4.6" ry="1.9" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="312.3" cy="107.3" rx="7.339823544624183" ry="3.1" fill="#8A5A0E" />
            <ellipse cx="312.3" cy="104.9" rx="7.339823544624183" ry="3.1" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="312.3" cy="104.9" rx="4.6" ry="1.8" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="223.6" cy="103.1" rx="8.28789723980086" ry="3.5" fill="#8A5A0E" />
            <ellipse cx="223.6" cy="100.7" rx="8.28789723980086" ry="3.5" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="223.6" cy="100.7" rx="5.1" ry="2.1" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="250" cy="103.9" rx="7.07910869314015" ry="3" fill="#8A5A0E" />
            <ellipse cx="250" cy="101.5" rx="7.07910869314015" ry="3" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="250" cy="101.5" rx="4.4" ry="1.8" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="276" cy="101.9" rx="8.233545223615588" ry="3.5" fill="#8A5A0E" />
            <ellipse cx="276" cy="99.5" rx="8.233545223615588" ry="3.5" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="276" cy="99.5" rx="5.1" ry="2.1" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="301.6" cy="103.4" rx="7.645892292025739" ry="3.2" fill="#8A5A0E" />
            <ellipse cx="301.6" cy="101" rx="7.645892292025739" ry="3.2" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="301.6" cy="101" rx="4.7" ry="1.9" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="20" cy="119.4" rx="7" ry="2.9" fill="#8A5A0E" />
            <ellipse cx="20" cy="117" rx="7" ry="2.9" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="20" cy="117" rx="4.3" ry="1.8" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="33" cy="121.4" rx="7" ry="2.9" fill="#8A5A0E" />
            <ellipse cx="33" cy="119" rx="7" ry="2.9" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="33" cy="119" rx="4.3" ry="1.8" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="46" cy="120" rx="7" ry="2.9" fill="#8A5A0E" />
            <ellipse cx="46" cy="117.6" rx="7" ry="2.9" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="46" cy="117.6" rx="4.3" ry="1.8" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="60" cy="121.8" rx="7" ry="2.9" fill="#8A5A0E" />
            <ellipse cx="60" cy="119.4" rx="7" ry="2.9" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="60" cy="119.4" rx="4.3" ry="1.8" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="76" cy="120.4" rx="7" ry="2.9" fill="#8A5A0E" />
            <ellipse cx="76" cy="118" rx="7" ry="2.9" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="76" cy="118" rx="4.3" ry="1.8" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="92" cy="122" rx="7" ry="2.9" fill="#8A5A0E" />
            <ellipse cx="92" cy="119.6" rx="7" ry="2.9" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="92" cy="119.6" rx="4.3" ry="1.8" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="26" cy="115" rx="7" ry="2.9" fill="#8A5A0E" />
            <ellipse cx="26" cy="112.6" rx="7" ry="2.9" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="26" cy="112.6" rx="4.3" ry="1.8" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <ellipse cx="40" cy="115.4" rx="7" ry="2.9" fill="#8A5A0E" />
            <ellipse cx="40" cy="113" rx="7" ry="2.9" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width=".7" />
            <ellipse cx="40" cy="113" rx="4.3" ry="1.8" fill="none" stroke="#8A5A0E" stroke-width=".8" />
            <g transform="translate(206 103) rotate(-6)">
                <path d="M-15 5 L-11 -5 L11 -5 L15 5 Z" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width="1" />
                <path d="M-11 -5 L-7 -10 L15 -10 L11 -5 Z" fill="#FFF0B0" stroke="#7A4E0C" stroke-width="1" />
                <path d="M11 -5 L15 -10 L19 0 L15 5 Z" fill="#B47A12" stroke="#7A4E0C" stroke-width="1" />
            </g>
            <g transform="translate(300 101) rotate(7)">
                <path d="M-15 5 L-11 -5 L11 -5 L15 5 Z" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width="1" />
                <path d="M-11 -5 L-7 -10 L15 -10 L11 -5 Z" fill="#FFF0B0" stroke="#7A4E0C" stroke-width="1" />
                <path d="M11 -5 L15 -10 L19 0 L15 5 Z" fill="#B47A12" stroke="#7A4E0C" stroke-width="1" />
            </g>
            <g transform="translate(232 97) scale(0.8)">
                <path d="M-8 -4 L-4.6 -8.6 L4.6 -8.6 L8 -4 L0 6.6 Z" fill="#8FD6FF" stroke="#EAF7FF" stroke-width="1.1" />
                <path d="M-8 -4 L8 -4 M-4.6 -8.6 L-3 -4 L0 6.6 L3 -4 L4.6 -8.6 M-3 -4 L0 -8.6 L3 -4" fill="none" stroke="#EAF7FF" stroke-width="0.8" />
            </g>
            <g transform="translate(272 95) scale(1)">
                <path d="M-8 -4 L-4.6 -8.6 L4.6 -8.6 L8 -4 L0 6.6 Z" fill="#8FD6FF" stroke="#EAF7FF" stroke-width="1.1" />
                <path d="M-8 -4 L8 -4 M-4.6 -8.6 L-3 -4 L0 6.6 L3 -4 L4.6 -8.6 M-3 -4 L0 -8.6 L3 -4" fill="none" stroke="#EAF7FF" stroke-width="0.8" />
            </g>
            <g transform="translate(318 108) scale(0.7)">
                <path d="M-8 -4 L-4.6 -8.6 L4.6 -8.6 L8 -4 L0 6.6 Z" fill="#8FD6FF" stroke="#EAF7FF" stroke-width="1.1" />
                <path d="M-8 -4 L8 -4 M-4.6 -8.6 L-3 -4 L0 6.6 L3 -4 L4.6 -8.6 M-3 -4 L0 -8.6 L3 -4" fill="none" stroke="#EAF7FF" stroke-width="0.8" />
            </g>
            <g transform="translate(54 112) scale(0.7)">
                <path d="M-8 -4 L-4.6 -8.6 L4.6 -8.6 L8 -4 L0 6.6 Z" fill="#8FD6FF" stroke="#EAF7FF" stroke-width="1.1" />
                <path d="M-8 -4 L8 -4 M-4.6 -8.6 L-3 -4 L0 6.6 L3 -4 L4.6 -8.6 M-3 -4 L0 -8.6 L3 -4" fill="none" stroke="#EAF7FF" stroke-width="0.8" />
            </g>
            <g class="ry-ba">
                <path d="M-70 -10 L-34 -10 L-74 138 L-110 138 Z" fill="#FFFFFF" opacity="0.13" />
            </g>
            <g opacity="0.6" style="filter: blur(4px)">
                <path d="M18 3 L312 3 C313 11 319 17 327 18 L327 110 C319 111 313 117 312 125 L18 125 C17 117 11 111 3 110 L3 18 C11 17 17 11 18 3 Z" fill="none" stroke="url(#ry-o) #F2C14E" stroke-width="3.4" />
            </g>
            <path d="M18 3 L312 3 C313 11 319 17 327 18 L327 110 C319 111 313 117 312 125 L18 125 C17 117 11 111 3 110 L3 18 C11 17 17 11 18 3 Z" fill="none" stroke="url(#ry-o) #F2C14E" stroke-width="3.4" />
            <path d="M18 3 L312 3 C313 11 319 17 327 18 L327 110 C319 111 313 117 312 125 L18 125 C17 117 11 111 3 110 L3 18 C11 17 17 11 18 3 Z" fill="none" stroke="#FFF6CF" stroke-width="0.8" opacity="0.7" />
            <path d="M22 8 L308 8 C310 15 315 20 322 22 L322 106 C315 108 310 113 308 120 L22 120 C20 113 15 108 8 106 L8 22 C15 20 20 15 22 8 Z" fill="none" stroke="#FFD45E" stroke-width="1.1" opacity="0.8" />
            <g>
                <g transform="translate(4.5 4.5) scale(.74)">
                    <path d="M12 40 C12 26 20 22 25 27 C29 32 23 37 19.4 33 M40 12 C26 12 22 20 27 25 C32 29 37 23 33 19.4 M12 40 C12 24 24 12 40 12" fill="none" stroke="#FFD45E" stroke-width="1.7" style="stroke-linecap: round; stroke-linejoin: round" />
                    <path d="M22 22 C27 20 31 24 30 30 C24 31 20 27 22 22 Z" fill="url(#ry-o) #F2C14E" />
                </g>
                <circle cx="8.4" cy="8.4" r="4.6" fill="#7A4E0C" />
                <circle cx="8.4" cy="8.4" r="3.9" fill="url(#ry-o) #F2C14E" />
                <circle cx="8.4" cy="8.4" r="2" fill="#E0244F" />
            </g>
            <g transform="translate(330 0) scale(-1 1)">
                <g transform="translate(4.5 4.5) scale(.74)">
                    <path d="M12 40 C12 26 20 22 25 27 C29 32 23 37 19.4 33 M40 12 C26 12 22 20 27 25 C32 29 37 23 33 19.4 M12 40 C12 24 24 12 40 12" fill="none" stroke="#FFD45E" stroke-width="1.7" style="stroke-linecap: round; stroke-linejoin: round" />
                    <path d="M22 22 C27 20 31 24 30 30 C24 31 20 27 22 22 Z" fill="url(#ry-o) #F2C14E" />
                </g>
                <circle cx="8.4" cy="8.4" r="4.6" fill="#7A4E0C" />
                <circle cx="8.4" cy="8.4" r="3.9" fill="url(#ry-o) #F2C14E" />
                <circle cx="8.4" cy="8.4" r="2" fill="#E0244F" />
            </g>
            <g transform="translate(0 128) scale(1 -1)">
                <g transform="translate(4.5 4.5) scale(.74)">
                    <path d="M12 40 C12 26 20 22 25 27 C29 32 23 37 19.4 33 M40 12 C26 12 22 20 27 25 C32 29 37 23 33 19.4 M12 40 C12 24 24 12 40 12" fill="none" stroke="#FFD45E" stroke-width="1.7" style="stroke-linecap: round; stroke-linejoin: round" />
                    <path d="M22 22 C27 20 31 24 30 30 C24 31 20 27 22 22 Z" fill="url(#ry-o) #F2C14E" />
                </g>
                <circle cx="8.4" cy="8.4" r="4.6" fill="#7A4E0C" />
                <circle cx="8.4" cy="8.4" r="3.9" fill="url(#ry-o) #F2C14E" />
                <circle cx="8.4" cy="8.4" r="2" fill="#E0244F" />
            </g>
            <g transform="translate(330 128) scale(-1 -1)">
                <g transform="translate(4.5 4.5) scale(.74)">
                    <path d="M12 40 C12 26 20 22 25 27 C29 32 23 37 19.4 33 M40 12 C26 12 22 20 27 25 C32 29 37 23 33 19.4 M12 40 C12 24 24 12 40 12" fill="none" stroke="#FFD45E" stroke-width="1.7" style="stroke-linecap: round; stroke-linejoin: round" />
                    <path d="M22 22 C27 20 31 24 30 30 C24 31 20 27 22 22 Z" fill="url(#ry-o) #F2C14E" />
                </g>
                <circle cx="8.4" cy="8.4" r="4.6" fill="#7A4E0C" />
                <circle cx="8.4" cy="8.4" r="3.9" fill="url(#ry-o) #F2C14E" />
                <circle cx="8.4" cy="8.4" r="2" fill="#E0244F" />
            </g>
            <g transform="translate(165 7.4) rotate(0) scale(0.95)">
                <path d="M0 -9 C4 -5 4 0 1.6 3 L-1.6 3 C-4 0 -4 -5 0 -9 Z" fill="url(#ry-o) #F2C14E" />
                <path d="M-2 3 C-5 -3 -11 -2 -10 3 C-9.4 6 -6 5 -6.4 2.6 C-4.6 3 -3.6 4 -3 6 Z M2 3 C5 -3 11 -2 10 3 C9.4 6 6 5 6.4 2.6 C4.6 3 3.6 4 3 6 Z" fill="url(#ry-o) #F2C14E" />
                <rect x="-5" y="3.4" width="10" height="2.6" rx="1" fill="#FFD45E" />
                <path d="M-1.6 6 L1.6 6 L0 10 Z" fill="url(#ry-o) #F2C14E" />
            </g>
            <g transform="translate(6.6 64) rotate(-90) scale(0.75)">
                <path d="M0 -9 C4 -5 4 0 1.6 3 L-1.6 3 C-4 0 -4 -5 0 -9 Z" fill="url(#ry-o) #F2C14E" />
                <path d="M-2 3 C-5 -3 -11 -2 -10 3 C-9.4 6 -6 5 -6.4 2.6 C-4.6 3 -3.6 4 -3 6 Z M2 3 C5 -3 11 -2 10 3 C9.4 6 6 5 6.4 2.6 C4.6 3 3.6 4 3 6 Z" fill="url(#ry-o) #F2C14E" />
                <rect x="-5" y="3.4" width="10" height="2.6" rx="1" fill="#FFD45E" />
                <path d="M-1.6 6 L1.6 6 L0 10 Z" fill="url(#ry-o) #F2C14E" />
            </g>
            <g transform="translate(323.4 64) rotate(90) scale(0.75)">
                <path d="M0 -9 C4 -5 4 0 1.6 3 L-1.6 3 C-4 0 -4 -5 0 -9 Z" fill="url(#ry-o) #F2C14E" />
                <path d="M-2 3 C-5 -3 -11 -2 -10 3 C-9.4 6 -6 5 -6.4 2.6 C-4.6 3 -3.6 4 -3 6 Z M2 3 C5 -3 11 -2 10 3 C9.4 6 6 5 6.4 2.6 C4.6 3 3.6 4 3 6 Z" fill="url(#ry-o) #F2C14E" />
                <rect x="-5" y="3.4" width="10" height="2.6" rx="1" fill="#FFD45E" />
                <path d="M-1.6 6 L1.6 6 L0 10 Z" fill="url(#ry-o) #F2C14E" />
            </g>
            <path d="M18 3 L312 3 C313 11 319 17 327 18 L327 110 C319 111 313 117 312 125 L18 125 C17 117 11 111 3 110 L3 18 C11 17 17 11 18 3 Z" pathLength="100" fill="none" stroke="#FFFFFF" stroke-width="6.8" class="ry-bo" style="filter: blur(4px)" />
            <path d="M18 3 L312 3 C313 11 319 17 327 18 L327 110 C319 111 313 117 312 125 L18 125 C17 117 11 111 3 110 L3 18 C11 17 17 11 18 3 Z" pathLength="100" fill="none" stroke="#FFFFFF" stroke-width="2" class="ry-bo" />
            <path d="M84 111 L100 113.6 L100 126 L84 129 L90 120 Z" fill="#B47A12" stroke="#7A4E0C" stroke-width="1.2" />
            <path d="M246 111 L230 113.6 L230 126 L246 129 L240 120 Z" fill="#B47A12" stroke="#7A4E0C" stroke-width="1.2" />
            <path d="M96 110 L234 110 L234 124.4 L96 124.4 Z" fill="url(#ry-o) #F2C14E" stroke="#7A4E0C" stroke-width="1.2" />
            <text x="165" y="121.2" text-anchor="middle" fill="#2A0914" style="font: 800 11px 'Barlow Condensed', sans-serif; letter-spacing: 1.1px">6 MESES DE CONSTANCIA</text>
            <path d="M0 -9 L1.4 -1.4 L9 0 L1.4 1.4 L0 9 L-1.4 1.4 L-9 0 L-1.4 -1.4 Z" fill="#FFFFFF" class="ry-de" style="--x: 227px; --y: 34px; animation-duration: 2.8s; animation-delay: 0.00s" />
            <path d="M0 -8 L1.3 -1.3 L8 0 L1.3 1.3 L0 8 L-1.3 1.3 L-8 0 L-1.3 -1.3 Z" fill="#FFFFFF" class="ry-de" style="--x: 274px; --y: 33px; animation-duration: 2.8s; animation-delay: -1.00s" />
            <path d="M0 -10 L1.6 -1.6 L10 0 L1.6 1.6 L0 10 L-1.6 1.6 L-10 0 L-1.6 -1.6 Z" fill="#FFFFFF" class="ry-de" style="--x: 251px; --y: 22px; animation-duration: 2.8s; animation-delay: -1.90s" />
            <path d="M0 -7 L1.1 -1.1 L7 0 L1.1 1.1 L0 7 L-1.1 1.1 L-7 0 L-1.1 -1.1 Z" fill="#FFFFFF" class="ry-de" style="--x: 298px; --y: 48px; animation-duration: 2.8s; animation-delay: -0.50s" />
            <path d="M0 -7 L1.1 -1.1 L7 0 L1.1 1.1 L0 7 L-1.1 1.1 L-7 0 L-1.1 -1.1 Z" fill="#FFFFFF" class="ry-de" style="--x: 204px; --y: 49px; animation-duration: 2.8s; animation-delay: -1.50s" />
            <path d="M0 -6 L1 -1 L6 0 L1 1 L0 6 L-1 1 L-6 0 L-1 -1 Z" fill="#FFFFFF" class="ry-de" style="--x: 232px; --y: 92px; animation-duration: 2.8s; animation-delay: -2.30s" />
            <path d="M0 -7 L1.1 -1.1 L7 0 L1.1 1.1 L0 7 L-1.1 1.1 L-7 0 L-1.1 -1.1 Z" fill="#FFFFFF" class="ry-de" style="--x: 272px; --y: 90px; animation-duration: 2.8s; animation-delay: -0.80s" />
            <path d="M0 -6 L1 -1 L6 0 L1 1 L0 6 L-1 1 L-6 0 L-1 -1 Z" fill="#FFFFFF" class="ry-de" style="--x: 18px; --y: 12px; animation-duration: 2.8s; animation-delay: -1.20s" />
            <path d="M0 -6 L1 -1 L6 0 L1 1 L0 6 L-1 1 L-6 0 L-1 -1 Z" fill="#FFFFFF" class="ry-de" style="--x: 314px; --y: 116px; animation-duration: 2.8s; animation-delay: -2.10s" />
            <path d="M0 -5 L0.8 -0.8 L5 0 L0.8 0.8 L0 5 L-0.8 0.8 L-5 0 L-0.8 -0.8 Z" fill="#FFFFFF" class="ry-de" style="--x: 54px; --y: 107px; animation-duration: 2.8s; animation-delay: -0.30s" />
        </svg>
    </div>
</template>

<style scoped>
.lienzo {
    border-radius: calc(14 * var(--u));
    background: radial-gradient(circle at 76% 44%, #6A1631 0%, #2A0914 46%, #12050A 100%);
}

.ry-ra {
    animation: ry-ra 26s linear infinite;
}

@keyframes ry-ra {
    to { transform:rotate(360deg) }
}

.ry-co {
    animation: ry-co 4s ease-in-out infinite;
}

@keyframes ry-co {
    0%,100% { transform:translateY(1.5px) rotate(-1.5deg) }
    50% { transform:translateY(-3px) rotate(1.5deg) }
}

.ry-ca {
    animation: ry-ca 4s linear infinite;
}

@keyframes ry-ca {
    0% { transform:translate(var(--x),-12px) }
    78% { opacity:1 }
    84%,100% { transform:translate(var(--x),112px); opacity:0 }
}

.ry-gi {
    animation: ry-gi 1s linear infinite;
}

@keyframes ry-gi {
    0%,100% { transform:scaleX(1) }
    50% { transform:scaleX(.12) }
}

.ry-ba {
    animation: ry-ba 5s ease-in-out infinite;
}

@keyframes ry-ba {
    0%,45% { transform:translateX(0) }
    85%,100% { transform:translateX(480px) }
}

.ry-bo {
    stroke-dasharray: 5 45;
    animation: ry-bo 5s linear infinite;
}

@keyframes ry-bo {
    to { stroke-dashoffset:-100 }
}

.ry-de {
    transform: translate(var(--x),var(--y));
    animation: ry-de 2.8s ease-in-out infinite;
}

@keyframes ry-de {
    0%,60%,100% { transform:translate(var(--x),var(--y)) scale(0) rotate(0deg) }
    30% { transform:translate(var(--x),var(--y)) scale(1) rotate(45deg) }
}
</style>

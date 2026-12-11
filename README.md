# Jujutsu Kaisen Wiki

## 1. Datos generales del alumno

| Campo | Dato |
|---|---|
| Nombre completo | Elías Rafael González Almazán |
| Número de control | IS21110116 |
| Grupo | _(escribe aquí tu grupo)_ |
| Carrera | Ingeniería en Sistemas Computacionales, ITESI |

## 2. Nombre del proyecto

**Jujutsu Kaisen Wiki**: landing page y wiki de personajes del manga y anime Jujutsu Kaisen.

🔗 **Aplicación publicada:** https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/ _(reemplaza por tu enlace de GitHub Pages)_

## 3. Introducción

Sitio web de fans sobre Jujutsu Kaisen (manga de Gege Akutami, anime de MAPPA). Incluye una landing con la historia, las técnicas de Gojo (Azul, Rojo y Púrpura) y los 20 dedos de Sukuna, y una wiki de 16 personajes cuyo catálogo se guarda en XML, se valida con un DTD y se muestra con XSLT. Un backend en Node.js con SQLite permite crear y eliminar personajes y publica el catálogo como servicio XML.

## 4. Objetivos

**General:** desarrollar una aplicación web que muestre información de Jujutsu Kaisen usando HTML, CSS, JavaScript, XML, DTD, XSLT, un backend y una base de datos.

**Específicos:**
- Diseñar una interfaz responsiva con paleta azul, rojo y púrpura y animaciones en CSS.
- Representar el catálogo de personajes en XML, validarlo con un DTD y transformarlo con XSLT.
- Construir una API REST con Express conectada a una base de datos SQLite.
- Publicar la parte estática en GitHub Pages y documentar qué funciona en línea y qué en local.

## 5. Justificación de la temática

Elegí Jujutsu Kaisen porque soy muy fan de la serie y creo que es un anime que todos deberían ver: además de su acción y sus personajes, deja muy buenas reflexiones. Además, su elenco amplio de hechiceros, maldiciones y técnicas, con datos bien definidos (nombre, tipo, rol e historia), lo vuelve una temática ideal para un catálogo en XML y para guardar en una base de datos.

## 6. Tecnologías y herramientas

- **HTML5, CSS3** (Flexbox, Grid, `clip-path`, animaciones `@keyframes`, `prefers-reduced-motion`) y **SVG** en línea.
- **JavaScript** (fetch, `DOMParser`, `XSLTProcessor`).
- **XML, DTD y XSLT 1.0.**
- **Node.js, Express** y **SQLite** (`better-sqlite3`).
- **Git y GitHub**, **GitHub Pages**, **Google Fonts** (Anton, Inter, Noto Serif JP).
- Herramientas de validación: `xmllint`.

## 7. Diagrama de arquitectura

```mermaid
flowchart LR
  N[Navegador] --> F[Frontend estático: HTML, CSS, JS]
  F -->|fetch| X[data/catalogo.xml + catalogo.xsl]
  F -->|fetch /api| B[Backend Express]
  B --> D[(SQLite: wiki.db)]
  B -->|/api/catalogo.xml| F
```

## 8. Bocetos de las interfaces

Ver [docs/mockups.md](docs/mockups.md).

## 9. Estructura del proyecto

```
jujutsu-kaisen-wiki/
├── index.html            # Landing page
├── pages/personajes.html # Wiki de personajes
├── css/                  # styles.css (landing) y wiki.css (wiki)
├── js/                   # app.js (lógica) y config.js (URL de la API)
├── assets/               # favicon.svg
├── data/                 # catalogo.xml, catalogo.dtd, catalogo.xsl
├── backend/              # server.js, package.json, .env.example
├── database/             # schema.sql y seed.sql
├── docs/                 # mockups
├── .gitignore
└── README.md
```

## 10. Bloques de código y funcionalidades

- **`js/app.js`**: detecta si el backend responde (`/api/health`). Descarga el XML (de la API o de `data/`) y el XSLT, los transforma con `XSLTProcessor` y filtra las tarjetas por nombre y tipo. Con backend activo habilita el formulario y el botón de eliminar.
- **`backend/server.js`**: endpoints `GET/POST /api/personajes`, `GET/PUT/DELETE /api/personajes/:id`, `GET /api/catalogo.xml` y `GET /api/health`. Las escrituras exigen el encabezado `x-admin-token`. Solo se publican las carpetas del frontend.
- **`css/styles.css`**: diseño de la landing y animaciones de energía maldita.

## 11. Base de datos

SQLite, archivo `database/wiki.db` (se crea solo al iniciar el servidor, con `schema.sql` y `seed.sql`).

| Campo | Tipo | Notas |
|---|---|---|
| id | INTEGER | clave primaria, autoincremental |
| nombre | TEXT | obligatorio, único |
| kanji | TEXT | obligatorio |
| tipo | TEXT | `aliado`, `villano` o `especial` (CHECK) |
| rol | TEXT | obligatorio |
| historia | TEXT | obligatorio |

## 12. XML, DTD y XSLT

- **`data/catalogo.xml`**: 16 elementos `<personaje id="pN" tipo="...">` con `nombre`, `kanji`, `rol` e `historia`.
- **`data/catalogo.dtd`**: define la estructura, `id` como tipo `ID` y `tipo` como enumeración.
- **`data/catalogo.xsl`**: convierte cada `<personaje>` en una tarjeta HTML.
- Validar el DTD: `xmllint --noout --valid data/catalogo.xml`

## 13. Instalación y ejecución local

Requisitos: Node.js 18 o superior.

```bash
cd backend
npm install
cp .env.example .env      # en Windows: copy .env.example .env
npm start
```

Abre http://localhost:3000. Cambia `ADMIN_TOKEN` en `.env` antes de usarlo.

## 14. Manual de usuario

1. En la landing, recorre las secciones con el menú y entra a **Wiki**.
2. Escribe en **Buscar** o elige un **Tipo** para filtrar los personajes.
3. Con el backend activo aparece el formulario **Agregar personaje**: llena los campos, escribe el token y pulsa **Guardar**.
4. Para borrar, pulsa **Eliminar** en una tarjeta e ingresa el token.

**Disponibilidad:**

| Función | GitHub Pages | Local (`npm start`) |
|---|---|---|
| Landing y animaciones | Sí | Sí |
| Wiki con filtros (XML + XSLT) | Sí | Sí |
| Crear y eliminar personajes (base de datos) | No | Sí |
| Servicio `/api/catalogo.xml` | No | Sí |

`localStorage` no se usa como sustituto de la base de datos.

## 15. Problemáticas y soluciones

- **GitHub Pages no ejecuta Node ni bases de datos:** la wiki detecta si hay API y, si no, lee `data/catalogo.xml`.
- **El navegador no valida DTD con `DOMParser`:** la validación se hace con `xmllint` y el DTD queda documentado.
- **Un atributo `ID` no puede empezar con número:** los identificadores del XML son `p1`, `p2`, etc.
- **Exponer la carpeta del proyecto filtraría `.env` y la base de datos:** el servidor publica solo `pages`, `css`, `js`, `assets` y `data`.

## 16. Conclusiones personales

Con este proyecto aprendí a combinar varias tecnologías en una sola aplicación: guardar datos en XML, validarlos con un DTD, mostrarlos con XSLT y conectarlos con una API y una base de datos. También entendí la diferencia entre un sitio estático y uno con backend: GitHub Pages solo publica archivos estáticos, así que la wiki funciona en línea con el XML y, en local, con la base de datos.

Lo más difícil fue lograr que la misma página funcionara en los dos escenarios, con y sin backend, y cuidar que el servidor no expusiera archivos privados como el `.env` o la base de datos. También me ayudó a ver lo importante que es documentar y hacer commits claros.

Como mejoras a futuro agregaría edición de personajes desde la interfaz, un inicio de sesión real en lugar de un solo token, más personajes y un backend publicado en un servicio en línea para que todas las funciones estén disponibles desde el sitio publicado.

## 17. Referencias y créditos

- MDN Web Docs: XSLTProcessor, DOMParser, CSS animations. https://developer.mozilla.org
- W3C: XML 1.0 y XSLT 1.0. https://www.w3.org
- Express: https://expressjs.com — better-sqlite3: https://github.com/WiseLibs/better-sqlite3
- Google Fonts: Anton, Inter y Noto Serif JP.
- Jujutsu Kaisen pertenece a Gege Akutami, Shueisha y MAPPA. Es un proyecto escolar sin fines de lucro. Los gráficos de la página son propios; no se usa arte oficial.

## 18. Enlaces de entrega

- Repositorio: _(pega aquí el enlace de tu repositorio)_
- Aplicación publicada: _(pega aquí tu enlace de GitHub Pages)_
- Video demostrativo: _(pega aquí tu enlace)_

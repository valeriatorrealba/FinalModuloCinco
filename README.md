# Gestor de Tareas

Este es un **gestor de tareas** que combina una API remota (MockAPI) con almacenamiento local (LocalStorage) y un sistema de autenticación simple.  
Permite registrar usuarios, iniciar sesión, crear, editar y eliminar tareas, además de mostrar estadísticas en tiempo real.

---

## Instrucciones de ejecución

1. Clona este repositorio:
   ```bash
   git clone git@github.com:valeriatorrealba/FinalModuloCinco.git
   ```
2. Abre la carpeta del proyecto:
   ```bash
   cd EVALFINAL
   ```
3. Abre el archivo `index.html` en tu navegador (puedes usar Live Server de VSCode para mayor comodidad).

⚠️ Importante: necesitas conexión a internet porque la API usa [MockAPI](https://mockapi.io/).

---

## Estructura de archivos

```bash

EVALFINAL/
├── assets/
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── core.js
│       ├── main.js
│       ├── render.js
│       └── store.js/
├── .gitignore
├── index.html
└── README.md
```


---

## Funcionalidades

- ✅ Registro e inicio de sesión
- ✅ Persistencia de usuarios con LocalStorage
- ✅ CRUD de tareas (crear, listar, actualizar, eliminar)
- ✅ Estadísticas de tareas completadas / pendientes
- ✅ Sincronización con API remota

---

## Tecnologías

- HTML5
- JavaScript
- LocalStorage
- MockAPI

## Autor
Desarrollado por Valeria Torrealba
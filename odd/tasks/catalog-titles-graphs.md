# catalog-titles-graphs

Catálogo `/proyectos`: títulos Title Case, grafos más ricos, métricas cortas y limpieza de los boards de diseño.

## Specs

- S1. Títulos de las fichas en Title Case, sin guion y de dos o más palabras: `Funky Forge`, `Funky Secure` y `Orca Status for Gentle Shell`; el nodo raíz del grafo usa el mismo título (y se alinean `Funky AI` y `Funky Theme`).
- S2. El título de `gentle-pi-orca-status` nombra gentle-shell: `Orca Status for Gentle Shell`.
- S3. Datos de arquitectura más ricos para `funky-forge`, `funky-secure` y `gentle-pi-orca-status` dentro de `NodeL` y el renderer de árbol actual; fuente: worktree `projects-catalog` (`docs/projects/candidatos/`, untracked/modificados allí).
- S4. Métricas de tarjeta más cortas para las tres fichas (Forge, Secure y Orca Status) y en la ficha de Orca la métrica de dependencias de runtime muestra `Cero`/`Zero` en vez de `0`.
- S5. Eliminar `design/projects-catalog/` (7 archivos implementados) y conservar `design/system.md`.
- S6. Documentar por qué se mantiene `pt-28 md:pt-32` en el encabezado del catálogo pese a que el aire superior parece mayor: navbar transparente sin borde al top; es efecto óptico.
- S7. Documentar el resto en `docs/rfcs/catalog-titles-graphs.md`, actualizar backlog y test de contrato; correr checks herméticos y build.

## Tasks

- T1. RFC de títulos, Orca Status, grafos, métricas, diseño y espaciado (S1-S6).
- T2. Títulos Title Case, allowlist y test de contrato (S1, S2).
- T3. Enriquecer arquitectura de `Funky Forge` (S3).
- T4. Enriquecer arquitectura de `Funky Secure` (S3).
- T5. Enriquecer arquitectura de `Orca Status for Gentle Shell` (S3).
- T6. Métricas cortas y `Cero`/`Zero` en Orca (S4).
- T7. Retirar `design/projects-catalog/` y documentar el espaciado (S5, S6).
- T8. Backlog, checks herméticos, build, medición en navegador, issue/PR/merge (S7).

## Log

- L1. Usuario: "quiero pasar a corregir los titles de los proyectos que quedo en backlog y la data de grafos mediocres de forge, secure y orca status para gentle-shell".
- L2. Usuario: "data mas rica, te dejo un ejemplo del title y grafo de secure vs funky-ai 🖼 #1 🖼 #2 , el title tiene minusculas y sin \" - \", title de 2 o mas palabras para orca status for gentle-shell. Ademas en gh el repo ahora predomina html, tal vez por diseños design/projects-catalog/ estos ya han sido implementados, no sé si recomiendes eliminarlos o dejar alguno. La info de proyectos se encuentra en el worktree projects catalog, ahi está como untracked por el momento, esto lo menciono para que sepas de donde obtener la data actualizada".
- L3. Corrección del usuario: los títulos van en Title Case, ej. "Gestión de Apoyos Sociales", igual en el grafo; eliminar `design/projects-catalog/`; Orca Status debe decir gentle-shell en un título de 2+ palabras; métrica de runtime de Orca como "Cero"/"Zero"; documentar el espaciado del encabezado; abrir issue y PR y mergear a main.
- L4. Usuario: "La metrica es muy larga para los 3 proyectos" (pills de tarjeta de Funky Forge, Funky Secure y Orca Status).
- L5. La data del worktree `projects-catalog` se queda untracked por ahora; no se copia a main.
- L6. Entrega: un solo PR pedido por el dueño (issue #80). El bulk son datos de grafos y docs/RFC; los boards de `design/projects-catalog/` se eliminan en un commit propio. Límite de revisión (~400 líneas): lo exceden los datos de arquitectura y la documentación, no lógica nueva.

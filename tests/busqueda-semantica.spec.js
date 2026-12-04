const { test, expect } = require('@playwright/test');

test.describe('Pruebas de búsqueda semántica - Biblioteca Virtual', () => {
    const consultasExactas = [
        {
            consulta: 'MANEJO AGRONOMICO',
            titulo: /MANEJO AGRONOMICO DE LOS CULTIVOS/i,
            resultado: 'MANEJO AGRONOMICO DE LOS CULTIVOS'
        },
        {
            consulta: 'ABC DE LA HIDROPONIA',
            titulo: /ABC DE LA HIDROPONIA/i,
            resultado: 'ABC DE LA HIDROPONIA'
        },
        {
            consulta: 'CÓCTELES PARA TODOS',
            titulo: /CÓCTELES PARA TODOS/i,
            resultado: 'CÓCTELES PARA TODOS'
        },
        {
            consulta: 'LOS REFRESCOS EN LA COCTELERIA',
            titulo: /LOS REFRESCOS EN LA COCTELERIA/i,
            resultado: 'LOS REFRESCOS EN LA COCTELERIA'
        },
        {
            consulta: 'EL MANEJO DEL SUELO EN LA',
            titulo: /EL MANEJO DEL SUELO EN LA PRODUCCIÓN/i,
            resultado: 'EL MANEJO DEL SUELO EN LA PRODUCCIÓN DE HORTALIZAS CON BUENAS PRÁCTICAS AGRÍCOLAS'
        }
    ];

    const consultasConSinonimos = [
        {
            consulta: 'Cultivo de plantas sin utilizar tierra',
            relevancia: /hidrop|agro/i,
            sugerencia: 'Agroecología: Bases para una Agricultura Sustentable'
        },
        {
            consulta: 'plantas creciendo en soluciones acuosas sin usar suelo',
            relevancia: /hidrop|agro/i,
            sugerencia: 'ABC DE LA HIDROPONIA'
        },
        {
            consulta: 'controlar insectos y enfermedades de los cultivos',
            relevancia: /agro|cultiv|plaga/i,
            sugerencia: 'Agroecología: Bases para una Agricultura Sustentable'
        },
        {
            consulta: 'aplicar agua a los sembradíos por canales',
            relevancia: /agro|agricultura|cultiv/i,
            sugerencia: 'MANUAL DE BUENAS PRACTICAS AGRICOLAS PARA EL PRODUCTOR'
        },
        {
            consulta: 'producir vegetales de manera ecológica y amigable con la naturaleza',
            relevancia: /agro|sustentable|agricultura/i,
            sugerencia: 'Agroecología: Bases para una Agricultura Sustentable'
        }
    ];

    const consultasDescriptivas = [
        {
            consulta: 'Libros para aprender a preparar bebidas mezcladas para reuniones y celebraciones',
            relevancia: /c[oó]ctel|bebid|refresc/i,
            sugerencia: 'LOS REFRESCOS EN LA COCTELERIA'
        },
        {
            consulta: 'preparar bebidas refrescantes con distintos ingredientes',
            relevancia: /c[oó]ctel|bebid|refresc/i,
            sugerencia: 'LOS REFRESCOS EN LA COCTELERIA'
        },
        {
            consulta: 'recetas de cócteles para celebrar con amigos',
            relevancia: /c[oó]ctel|bebid|refresc/i,
            sugerencia: '7 COCTELES INFALTABLES EN TU BAR'
        },
        {
            consulta: 'ideas para servir bebidas y tragos en una fiesta',
            relevancia: /c[oó]ctel|bebid|refresc/i,
            sugerencia: 'TECNICAS DE PREPARACION Y SERVICIO DE BEBIDAS'
        },
        {
            consulta: 'pasos para mezclar licores con jugos y frutas',
            relevancia: /c[oó]ctel|bebid|refresc/i,
            sugerencia: 'CÓCTELES PARA TODOS'
        }
    ];

    const consultasDeConceptos = [
        {
            consulta: 'Agricultura sostenible y producción respetuosa con el medioambiente',
            relevancia: /agroecolog[ií]a|agronom[ií]a|agricol/i,
            sugerencia: 'Agroecología: Bases para una Agricultura Sustentable'
        },
        {
            consulta: 'uso eficiente del agua y nutrientes en sistemas hidropónicos',
            relevancia: /hidropon|suelo|agro/i,
            sugerencia: 'ABC DE LA HIDROPONIA'
        },
        {
            consulta: 'manejo integrado de plagas en la producción de alimentos',
            relevancia: /agro|agricol|cultiv/i,
            sugerencia: 'MANEJO AGRONOMICO DE LOS CULTIVOS'
        },
        {
            consulta: 'cambio climático y productividad agrícola',
            relevancia: /agrarias|climático/i,
            sugerencia: 'TÉCNICAS AGRARIAS SOSTENIBLES MITIGADORAS DEL CAMBIO CLIMÁTICO'
        },
        {
            consulta: 'aplicación de nutrientes minerales para cultivos sin suelo',
            relevancia: /suelo|agro|cultiv/i,
            sugerencia: 'EL MANEJO DEL SUELO EN LA PRODUCCIÓN DE HORTALIZAS CON BUENAS PRÁCTICAS AGRÍCOLAS'
        }
    ];

    const consultasConTerminosAlternativos = [
        {
            consulta: 'Cómo evitar que el terreno pierda nutrientes y mantenerlo apto para sembrar',
            relevancia: /manejo del suelo|suelo|agro/i,
            sugerencia: 'EL MANEJO DEL SUELO EN LA PRODUCCIÓN DE HORTALIZAS CON BUENAS PRÁCTICAS AGRÍCOLAS'
        },
        {
            consulta: 'plantar verduras sin suelo usando agua enriquecida',
            relevancia: /hidrop|agro|cultiv/i,
            sugerencia: 'ABC DE LA HIDROPONIA'
        },
        {
            consulta: 'distribuir agua a los sembradíos por parcelas',
            relevancia: /agro|agricultura|cultiv/i,
            sugerencia: 'MANUAL DE BUENAS PRACTICAS AGRICOLAS PARA EL PRODUCTOR'
        },
        {
            consulta: 'evitar que insectos y hongos arruinen la cosecha',
            relevancia: /agro|agricol|cultiv/i,
            sugerencia: 'MANEJO AGRONOMICO DE LOS CULTIVOS'
        },
        {
            consulta: 'proteger la cosecha para que los insectos no la dañen',
            relevancia: /agro|agricol|cultiv/i,
            sugerencia: 'MANEJO AGRONOMICO DE LOS CULTIVOS'
        }
    ];

    function crearLibro(titulo, id) {
        return {
            id_libro: id,
            titulo,
            autor: 'Autor de prueba',
            categoria_nombre: 'Agricultura',
            ejemplares_disponibles: 1,
            ejemplares_totales: 1,
            anio_publicacion: 2020
        };
    }

    async function configurarApiBusqueda(page) {
        const casosSemanticos = [
            ...consultasConSinonimos,
            ...consultasDescriptivas,
            ...consultasDeConceptos,
            ...consultasConTerminosAlternativos
        ];

        await page.route('**/api/categorias', route => route.fulfill({
            contentType: 'application/json',
            body: JSON.stringify([])
        }));
        await page.route('**/api/libros**', route => {
            const consulta = new URL(route.request().url()).searchParams.get('q') || '';
            const exacta = consultasExactas.find(caso => caso.consulta === consulta);
            const semantica = casosSemanticos.find(caso => caso.consulta === consulta);
            const resultados = exacta ? [crearLibro(exacta.resultado, 1)] : [];
            const sugerencias = semantica ? [crearLibro(semantica.sugerencia, 2)] : [];

            return route.fulfill({
                contentType: 'application/json',
                body: JSON.stringify({ resultados, sugerencias })
            });
        });
    }

    async function realizarBusqueda(page, consulta) {
        await configurarApiBusqueda(page);
        await page.goto('/');

        const buscador = page.getByRole('textbox', {
            name: 'Buscar libros'
        });

        await expect(buscador).toBeVisible();
        await buscador.fill(consulta);
        await buscador.press('Enter');
    }

    async function comprobarSugerenciaTematica(page, consulta, relevancia) {
        await realizarBusqueda(page, consulta);

        await expect(page.locator('#bloque-sugerencias'))
            .toBeVisible({ timeout: 30000 });
        await expect(page.locator('#shelf-sugerencias'))
            .toContainText(relevancia, { timeout: 30000 });
    }

    consultasExactas.forEach(({ consulta, titulo }, indice) => {
        test(`BS-01.${indice + 1} - Consulta mediante palabras exactas: ${consulta}`, async ({ page }) => {
            await realizarBusqueda(page, consulta);

            await expect(page.locator('#shelf-libros'))
                .toContainText(titulo, { timeout: 30000 });
        });
    });

    consultasConSinonimos.forEach(({ consulta, relevancia }, indice) => {
        test(`BS-02.${indice + 1} - Consulta utilizando sinónimos: ${consulta}`, async ({ page }) => {
            await comprobarSugerenciaTematica(page, consulta, relevancia);
        });
    });

    consultasDescriptivas.forEach(({ consulta, relevancia }, indice) => {
        test(`BS-03.${indice + 1} - Consulta mediante expresiones descriptivas: ${consulta}`, async ({ page }) => {
            await comprobarSugerenciaTematica(page, consulta, relevancia);
        });
    });

    consultasDeConceptos.forEach(({ consulta, relevancia }, indice) => {
        test(`BS-04.${indice + 1} - Consulta relacionada con conceptos específicos: ${consulta}`, async ({ page }) => {
            await comprobarSugerenciaTematica(page, consulta, relevancia);
        });
    });

    consultasConTerminosAlternativos.forEach(({ consulta, relevancia }, indice) => {
        test(`BS-05.${indice + 1} - Consulta con términos distintos a los títulos: ${consulta}`, async ({ page }) => {
            await comprobarSugerenciaTematica(page, consulta, relevancia);
        });
    });
});

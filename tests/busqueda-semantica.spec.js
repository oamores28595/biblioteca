const { test, expect } = require('@playwright/test');

test.describe('Pruebas de búsqueda semántica - Biblioteca Virtual', () => {
    async function realizarBusqueda(page, consulta) {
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

    const consultasExactas = [
        {
            consulta: 'MANEJO AGRONOMICO',
            titulo: /MANEJO AGRONOMICO DE LOS CULTIVOS/i
        },
        {
            consulta: 'ABC DE LA HIDROPONIA',
            titulo: /ABC DE LA HIDROPONIA/i
        },
        {
            consulta: 'CÓCTELES PARA TODOS',
            titulo: /CÓCTELES PARA TODOS/i
        },
        {
            consulta: 'LOS REFRESCOS EN LA COCTELERIA',
            titulo: /LOS REFRESCOS EN LA COCTELERIA/i
        },
        {
            consulta: 'EL MANEJO DEL SUELO EN LA',
            titulo: /EL MANEJO DEL SUELO EN LA PRODUCCIÓN/i
        }
    ];

    consultasExactas.forEach(({ consulta, titulo }, indice) => {
        test(`BS-01.${indice + 1} - Consulta mediante palabras exactas: ${consulta}`, async ({ page }) => {
            await realizarBusqueda(page, consulta);

            await expect(page.locator('#shelf-libros'))
                .toContainText(titulo, { timeout: 30000 });
        });
    });

    const consultasConSinonimos = [
        {
            consulta: 'Cultivo de plantas sin utilizar tierra',
            relevancia: /hidrop|agro/i
        },
        {
            consulta: 'plantas creciendo en soluciones acuosas sin usar suelo',
            relevancia: /hidrop|agro/i
        },
        {
            consulta: 'controlar insectos y enfermedades de los cultivos',
            relevancia: /agro|cultiv|plaga/i
        },
        {
            consulta: 'aplicar agua a los sembradíos por canales',
            relevancia: /agro|agricultura|cultiv/i
        },
        {
            consulta: 'producir vegetales de manera ecológica y amigable con la naturaleza',
            relevancia: /agro|sustentable|agricultura/i
        }
    ];

    consultasConSinonimos.forEach(({ consulta, relevancia }, indice) => {
        test(`BS-02.${indice + 1} - Consulta utilizando sinónimos: ${consulta}`, async ({ page }) => {
            await comprobarSugerenciaTematica(page, consulta, relevancia);
        });
    });

    const consultasDescriptivas = [
        {
            consulta: 'Libros para aprender a preparar bebidas mezcladas para reuniones y celebraciones',
            relevancia: /c[oó]ctel|bebid|refresc/i
        },
        {
            consulta: 'preparar bebidas refrescantes con distintos ingredientes',
            relevancia: /c[oó]ctel|bebid|refresc/i
        },
        {
            consulta: 'recetas de cócteles para celebrar con amigos',
            relevancia: /c[oó]ctel|bebid|refresc/i
        },
        {
            consulta: 'ideas para servir bebidas y tragos en una fiesta',
            relevancia: /c[oó]ctel|bebid|refresc/i
        },
        {
            consulta: 'pasos para mezclar licores con jugos y frutas',
            relevancia: /c[oó]ctel|bebid|refresc/i
        }
    ];

    consultasDescriptivas.forEach(({ consulta, relevancia }, indice) => {
        test(`BS-03.${indice + 1} - Consulta mediante expresiones descriptivas: ${consulta}`, async ({ page }) => {
            await comprobarSugerenciaTematica(page, consulta, relevancia);
        });
    });

    const consultasDeConceptos = [
        {
            consulta: 'Agricultura sostenible y producción respetuosa con el medioambiente',
            relevancia: /agroecolog[ií]a|agronom[ií]a|agricol/i
        },
        {
            consulta: 'uso eficiente del agua y nutrientes en sistemas hidropónicos',
            relevancia: /hidropon|suelo|agro/i
        },
        {
            consulta: 'manejo integrado de plagas en la producción de alimentos',
            relevancia: /agro|agricol|cultiv/i
        },
        {
            consulta: 'cambio climático y productividad agrícola',
            relevancia: /agro|agricol|ambiente/i
        },
        {
            consulta: 'aplicación de nutrientes minerales para cultivos sin suelo',
            relevancia: /suelo|agro|cultiv/i
        }
    ];

    consultasDeConceptos.forEach(({ consulta, relevancia }, indice) => {
        test(`BS-04.${indice + 1} - Consulta relacionada con conceptos específicos: ${consulta}`, async ({ page }) => {
            await comprobarSugerenciaTematica(page, consulta, relevancia);
        });
    });

    const consultasConTerminosAlternativos = [
        {
            consulta: 'Cómo evitar que el terreno pierda nutrientes y mantenerlo apto para sembrar',
            relevancia: /manejo del suelo|suelo|agro/i
        },
        {
            consulta: 'plantar verduras sin suelo usando agua enriquecida',
            relevancia: /hidrop|agro|cultiv/i
        },
        {
            consulta: 'distribuir agua a los sembradíos por parcelas',
            relevancia: /agro|agricultura|cultiv/i
        },
        {
            consulta: 'evitar que insectos y hongos arruinen la cosecha',
            relevancia: /agro|agricol|cultiv/i
        },
        {
            consulta: 'proteger la cosecha para que los insectos no la dañen',
            relevancia: /agro|agricol|cultiv/i
        }
    ];

    consultasConTerminosAlternativos.forEach(({ consulta, relevancia }, indice) => {
        test(`BS-05.${indice + 1} - Consulta con términos distintos a los títulos: ${consulta}`, async ({ page }) => {
            await comprobarSugerenciaTematica(page, consulta, relevancia);
        });
    });
});

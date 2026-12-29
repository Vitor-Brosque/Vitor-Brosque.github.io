import { expect, test } from '@playwright/test';

const casos = [
  { caminho: '/projetos/rodoviariaos/', numero: '1.000', deixei: /O filtro só na aplicação/, proibida: /Desafios/ },
  { caminho: '/en/projects/rodoviariaos/', numero: '1,000', deixei: /Filtering only in the application/, proibida: /Challenges/ },
] as const;

for (const c of casos) {
  test(`${c.caminho}: Em resumo vem antes de O problema e traz os números`, async ({ page }) => {
    await page.goto(c.caminho);
    const resumo = page.locator('#em-resumo');
    await expect(resumo).toBeVisible();
    const antes = await page.evaluate(() => {
      const a = document.getElementById('em-resumo');
      const b = document.getElementById('problema');
      return Boolean(a && b && a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    expect(antes).toBe(true);
    await expect(page.locator('.em-resumo')).toContainText(c.numero);
  });

  test(`${c.caminho}: abrir uma decisão mostra o que ficou de lado`, async ({ page }) => {
    await page.goto(c.caminho);
    const primeira = page.locator('details.decisao').first();
    await expect(primeira).not.toHaveAttribute('open', '');
    await primeira.locator('summary').click();
    await expect(primeira.getByText(c.deixei)).toBeVisible();
  });

  test(`${c.caminho}: não existe seção de desafios`, async ({ page }) => {
    await page.goto(c.caminho);
    await expect(page.locator('body')).not.toContainText(c.proibida);
  });
}

const antesDepois = [
  { caminho: '/projetos/rodoviariaos/', titulo: 'Antes e depois', cabecalho: ['O que mudou', 'Antes', 'Depois'], primeira: ['Carregar a lista completa de clientes', '6,6 s', '0,25 s'] },
  { caminho: '/en/projects/rodoviariaos/', titulo: 'Before and after', cabecalho: ['What changed', 'Before', 'After'], primeira: ['Loading the full list of leads', '6.6 s', '0.25 s'] },
] as const;

for (const c of antesDepois) {
  test(`${c.caminho}: o antes e depois fica entre o que ele faz e os detalhes, com a tabela e as telas`, async ({ page }) => {
    await page.goto(c.caminho);
    const secao = page.locator('section[aria-labelledby="antes-depois"]');
    await expect(secao.locator('h2')).toHaveText(c.titulo);
    const ordem = await page.evaluate(() =>
      ['faz', 'antes-depois', 'detalhes'].map((id) => document.getElementById(id)!.getBoundingClientRect().top + window.scrollY),
    );
    expect(ordem[0]).toBeLessThan(ordem[1]);
    expect(ordem[1]).toBeLessThan(ordem[2]);
    await expect(secao.locator('thead th')).toHaveText([...c.cabecalho]);
    await expect(secao.locator('tbody tr')).toHaveCount(5);
    await expect(secao.locator('tbody tr').first().locator('th, td')).toHaveText([...c.primeira]);
    // Quinze pares de telas, cada um com a imagem que abre ampliada.
    await expect(secao.locator('.antes-depois-telas li')).toHaveCount(15);
    await expect(secao.locator('.antes-depois-telas [data-ampliar]')).toHaveCount(15);
  });
}

test('as páginas sem antes e depois não ganham a seção', async ({ page }) => {
  for (const caminho of ['/projetos/life-rpg/', '/projetos/technews/']) {
    await page.goto(caminho);
    await expect(page.locator('#antes-depois')).toHaveCount(0);
  }
});

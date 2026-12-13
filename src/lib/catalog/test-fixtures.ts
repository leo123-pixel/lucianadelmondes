import type { CatalogModel, ModelRow } from "./models";

/** Linha de `hearing_aid_models` para os testes; só o que o teste muda vai em `over`. */
export function modelRow(over: Partial<ModelRow> & { slug: string }): ModelRow {
  return {
    id: `id-${over.slug}`,
    name: over.slug,
    label: null,
    summary: `Resumo ${over.slug}`,
    description: null,
    indicated_for: null,
    technology_level: null,
    hearing_loss_degrees: [],
    styles: [],
    features: [],
    colors: [],
    rechargeable: false,
    connectivity: [],
    is_discreet: false,
    is_active: true,
    is_featured: false,
    sort_order: 0,
    seo_title: null,
    seo_description: null,
    hearing_aid_media: [],
    ...over,
  };
}

/** Modelo já no formato das telas, para filtros e seleção. */
export function catalogModel(over: Partial<CatalogModel> & { slug: string }): CatalogModel {
  return {
    id: `id-${over.slug}`,
    name: over.slug,
    label: null,
    summary: `Resumo ${over.slug}`,
    description: null,
    indicatedFor: null,
    technologyLevel: null,
    hearingLossDegrees: [],
    styles: [],
    features: [],
    colors: [],
    rechargeable: false,
    connectivity: [],
    isDiscreet: false,
    isFeatured: false,
    sortOrder: 0,
    seoTitle: null,
    seoDescription: null,
    photos: [],
    ...over,
  };
}

/// <reference path="../pb_data/types.d.ts" />
migrate(
  (app) => {
    const collection = app.findCollectionByNameOrId('listings')
    collection.fields.add(
      new Field({
        type: 'select',
        name: 'segmento',
        maxSelect: 1,
        values: [
          'Alimentação',
          'Beleza e Estética',
          'Educação',
          'Saúde',
          'Tecnologia',
          'Serviços',
          'Comércio',
          'Construção',
          'Transporte',
          'Outro',
        ],
      }),
    )
    app.save(collection)
  },
  (app) => {
    const collection = app.findCollectionByNameOrId('listings')
    collection.fields.removeByName('segmento')
    app.save(collection)
  },
)

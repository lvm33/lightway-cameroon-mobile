import { createManualTrip } from '../manualTrip';

describe('createManualTrip', () => {
  it('prépare un trajet à partir de lieux saisis et nettoie les espaces', () => {
    expect(createManualTrip('  Marché central  ', ' Aéroport ')).toEqual({
      origin: 'Marché central',
      destination: 'Aéroport',
    });
  });

  it('refuse un départ ou une destination vide', () => {
    expect(createManualTrip('', 'Aéroport')).toBeNull();
    expect(createManualTrip('Marché central', '   ')).toBeNull();
  });
});

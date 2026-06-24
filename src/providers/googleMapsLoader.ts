import { Loader } from '@googlemaps/js-api-loader';

export async function loadGoogleMaps(apiKey: string) {
  const loader = new Loader({
    apiKey,
    version: 'weekly',
    libraries: ['places'],
    language: 'vi',
    region: 'VN',
  });

  return loader.load();
}

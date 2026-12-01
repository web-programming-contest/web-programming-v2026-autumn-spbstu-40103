import {Router as createRouter} from 'express';
import {requireAuth} from '../middleware/auth.js';
import {readJson} from '../utils/storage.js';

export function productsRouter(productsFile) {
  const router = createRouter();

  router.get('/featured', async (req, res) => {
    const products = await readJson(productsFile);
    const featured = products
      .filter((product) => product.isHit || product.isNew)
      .map(
        ({
          id,
          name,
          price,
          image,
          rating,
          isHit,
          isNew,
          hitRank,
          release,
          newRank,
          description,
          specs,
        }) => ({
          id,
          name,
          price,
          image,
          rating,
          isHit,
          isNew,
          hitRank,
          release,
          newRank,
          description,
          specs,
        }),
      );
    res.json(featured);
  });

  router.get('/goods', requireAuth, async (req, res) => {
    res.json(await readJson(productsFile));
  });

  return router;
}

import original from './next.config.legacy.mjs';
import withCinematic from './cinematic-config.cjs';
export default withCinematic(original, '/cinematic/homepage');

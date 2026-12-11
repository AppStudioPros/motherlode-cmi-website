import { HomeCard } from './Atlas';
import { config, sites } from './product';
export default function HomeAtlas(){return <HomeCard config={config} sites={sites.filter(s=>s.id===config.featured)}/>}

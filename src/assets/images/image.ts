import image1 from './image1.jpg';
import image2 from './image2.jpg';
import image3 from './image3.jpg';
import image4 from './image4.jpg';
import logo from "./logonb-removebg-preview.png"
import pizza from "./pizzacategorie.webp"
import sushi from "./sushicategorie.webp"
import burger from "./burgercategorie.webp"
import local from "./localcategorie.webp"
import grillade from "./grilladecategorie.webp"
import salade from "./saladecategorie.webp"
import african from "./africancategorie.webp"
import foodRegister from "./food.webp"
import foodloginres from "./foodloginres.webp"
import congocities from "./congocities.json"
export const images = [
    {
        id: 1,
        src: image1,
        alt: 'Image 1',
        title: 'Image 1 Title',
        description: 'Description for Image 1',
    },
    {
        id: 2,
        src: image2,
        alt: 'Image 2',
        title: 'Image 2 Title', 
        description: 'Description for Image 2',
    },
    {
        id: 3,
        src: image3,
        alt: 'Image 3',
        title: 'Image 3 Title', 
        description: 'Description for Image 3',
    },
    {
        id: 4,
        src: image4,
        alt: 'Image 4',
        title: 'Image 4 Title', 
        description: 'Description for Image 4',
    },
];
export default images;
export { logo };
export { pizza,sushi,burger,local,grillade,salade,african,foodRegister,foodloginres,congocities };
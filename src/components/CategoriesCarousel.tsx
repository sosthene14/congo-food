import Carousel from "react-multi-carousel"
import CategoryCard from "./CategoryCard"
import { african, burger, grillade, local, pizza, salade, sushi } from "../assets/images/image";

export const CategoriesCarousel = () => {


  const categories = [
    {
      id: 1,
      name: 'Pizza',
      image: pizza,
    },
    {
      id: 2,
      name: 'Sushi',
      image: sushi,
    },
    {
      id: 3,
      name: 'Burger',
      image: burger,
    },
    {
      id: 4,
      name: 'Plats locaux',
      image: local,
    },
    {
      id: 5,
      name: 'Grillades',
      image: grillade,
    },
    {
      id: 6,
      name: 'Salade',
      image: salade
    },
    {
      id: 7,
      name: 'Plats africains',
      image: african,
    }
  ];
      
  return (
    <div><Carousel
    additionalTransfrom={0}
    autoPlay={true}
    arrows
    autoPlaySpeed={3000}
    centerMode={false}
    className="gap-4"
    containerClass="container-with-dots"
    dotListClass=""
    draggable
    focusOnSelect={false}
    infinite
    itemClass="px-2"
    keyBoardControl
    minimumTouchDrag={80}
    pauseOnHover
    renderArrowsWhenDisabled={false}
    renderButtonGroupOutside={false}
    renderDotsOutside={false}
    responsive={{
      desktop: {
        breakpoint: {
          max: 3000,
          min: 1024
        },
        items: 3,
        partialVisibilityGutter: 40
      },
      mobile: {
        breakpoint: {
          max: 464,
          min: 0
        },
        items: 1,
        partialVisibilityGutter: 30
      },
      tablet: {
        breakpoint: {
          max: 1024,
          min: 464
        },
        items: 2,
        partialVisibilityGutter: 30
      }
    }}
    rewind={false}
    rewindWithAnimation={false}
    rtl={false}
    shouldResetAutoplay
    showDots={false}
    sliderClass=""
    slidesToSlide={1}
    swipeable
  >
      {categories.map((category) => (
            <CategoryCard category={category} />
    ))}
  </Carousel></div>
  )
}

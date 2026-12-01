import masterCover from '../assets/master.jpg';
import crimeCover from '../assets/crime.jpg';
import cover1984 from '../assets/1984.jpg';

export const initialBooks = [
  {
    id: 1,
    title: 'Мастер и Маргарита',
    description: 'Роман Михаила Булгакова о визите дьявола в Москву 1930-х.',
    price: 650,
    cover: masterCover,
    ratingSum: 46,
    ratingCount: 10,
  },
  {
    id: 2,
    title: 'Преступление и наказание',
    description: 'Психологический роман Ф. М. Достоевского.',
    price: 580,
    cover: crimeCover,
    ratingSum: 43,
    ratingCount: 10,
  },
  {
    id: 3,
    title: '1984',
    description: 'Антиутопия Джорджа Оруэлла о тоталитарном обществе.',
    price: 520,
    cover: cover1984,
    ratingSum: 38,
    ratingCount: 9,
  },
];

export function getRating(book) {
  return book.ratingCount === 0 ? 0 : book.ratingSum / book.ratingCount;
}

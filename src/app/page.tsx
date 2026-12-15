// Period typefaces, bundled with the site (open licence, OFL) so every visitor sees the same
// letters. "latin-" files carry only the Latin alphabet, which keeps the download small.
import '@fontsource/im-fell-english/latin-400.css';        // headings: the Fell Types, cut for Oxford University Press in the 1670s
import '@fontsource/im-fell-english/latin-400-italic.css';
import '@fontsource/im-fell-english-sc/latin-400.css';     // true small capitals
import '@fontsource/libre-caslon-text/latin-400.css';      // body: Caslon, the standard English book face
import '@fontsource/libre-caslon-text/latin-400-italic.css';
import '@fontsource/libre-caslon-text/latin-700.css';
import './book.css';
import Book from '@/components/book/Book';

// The home page is "The printed book". The earlier accordion layout is untouched in
// src/components/Accordion.tsx (and on the master / motion-polish branches).
export default function Home() {
  return <Book />;
}

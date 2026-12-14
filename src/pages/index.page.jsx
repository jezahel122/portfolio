/* eslint-disable react/jsx-props-no-spreading */
import Home from '@src/pages/components/home/Index';
import About from '@src/pages/components/about/Index';
import Services from '@src/pages/about/components/services/Services';
import Clients from '@src/pages/components/clients/Index';
import CustomHead from '@src/components/dom/CustomHead';
import ScrollThread from '@src/pages/components/ScrollThread';
import TechWall from '@src/pages/components/techWall/Index';

const seo = {
  title: 'Jez - Frontend Developer Portfolio',
  description:
    'Self-taught front-end developer from Greece, crafting sleek and efficient web, desktop, and mobile apps. Combining creativity and technical skill to deliver innovative user-centric solutions.',
  keywords: [
    'Jez',
    'Jezahel Revelo',
    'Frontend',
    'Engineer',
    'Portfolio',
    'Web Development',
    'React Developer',
    'Developer',
    'Web Applications',
    'Responsive Design',
    'Progressive Web Apps',
    'Freelance Developer',
    'Modern Web Development',
    'cross-platform development',
    'Greek',
    'JavaScript',
    'Typescript',
    'Next.js',
    'React',
    'React Native',
    'Electron js',
    'HTML',
    'CSS',
  ],
};

function Page() {
  return (
    <>
      <CustomHead {...seo} />
      <Home />
      <ScrollThread>
        <About />
        <Clients />
      </ScrollThread>
      <Services />
      <TechWall />
    </>
  );
}

export default Page;

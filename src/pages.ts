export const origin = 'https://www.repath.life'
export const pages = {
  '/': {
    title: 'Repath Khan | Software Engineer & Leemer Group Founder',
    description:
      'Repath Khan is a software engineer in Waterford, Ireland, and founder of Leemer Group. Explore Critique, Founder2, DáilDex and his work testing AI models.',
    image: 'share.png',
    alt: 'Repath Khan’s pixel-art Waterford waterfront',
  },
  '/about': {
    title: 'About Repath Khan | AI & Software Engineering in Waterford',
    description:
      'Meet Repath “Ray” Khan, from writing manufacturing software at Analog Devices to testing AI models, building Leemer Group and co-founding a community football club.',
    image: 'factory.jpg',
    alt: 'Illustration of the manufacturing floor from Ray’s story',
  },
  '/story': {
    title: 'Call me Ray | A short film about Repath Khan',
    description:
      'Watch Repath Khan’s 62-second animated story, from a Waterford takeaway to AI testing, Leemer Group and community football. Includes captions and a transcript.',
    image: 'poster.jpg',
    alt: 'Call me Ray, a pixel-art film set in Waterford, Ireland',
  },
  '/daildex': {
    title: 'How I built DáilDex with Oireachtas open data | Repath Khan',
    description:
      'Repath Khan explains how DáilDex turns Irish parliamentary records into alerts for a TD’s votes, speeches and questions, with links to the open-source backend.',
    image: 'daildex.jpg',
    alt: 'A scene from the film showing DáilDex delivering a parliamentary alert',
  },
}
export type Page = keyof typeof pages
export const email = 'ray@critique.sh'
export const linkedin = 'https://www.linkedin.com/in/repath-khan-919287202/'
export const github = 'https://github.com/repath500'

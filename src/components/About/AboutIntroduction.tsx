// src/components/About/AboutIntroduction.tsx
import Image from 'next/image';
import styles from './About.module.scss';

export default function AboutIntroduction({ data }: { data: any }) {
  // Each line of the ACF "Intro Text" field becomes a paragraph (blank lines skipped)
  const paragraphs: string[] = (data?.introText || '')
    .split('\n')
    .map((line: string) => line.trim())
    .filter(Boolean);

  // The first two paragraphs sit beside the image; the rest of the story
  // flows below in two columns so it isn't one long wall of text
  const leadParagraphs = paragraphs.slice(0, 2);
  const storyParagraphs = paragraphs.slice(2);

  return (
    <section className={styles.introSectionForest}>
      <div className="container">
        <div className={styles.introGrid}>
          
          <div className={styles.introContentLeft}>
            <h2>{data?.introTitle || "Wellness Immersed in Nature"}</h2>
            <div className={styles.introBody}>
              {leadParagraphs.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          </div>

          <div className={styles.introImageSide}>
            <div className={styles.imageContainer}>
              <Image 
                src={data?.introImage?.node?.sourceUrl || '/placeholder-nature.jpg'} 
                alt="Wellness in Nature"
                width={600}
                height={500}
                className={styles.sideImage}
              />
            </div>
          </div>

        </div>

        {storyParagraphs.length > 0 && (
          <div className={styles.introStory}>
            {storyParagraphs.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
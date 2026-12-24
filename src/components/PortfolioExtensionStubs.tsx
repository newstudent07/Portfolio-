import React from 'react';

const ACADEMIC_MILESTONES = [
  'Maintain consistent academic excellence and achieve a strong CGPA throughout my B.Tech journey.',
  'Develop strong programming and problem-solving skills in Python, C++, and Data Structures & Algorithms.',
  'Build 5–8 impactful projects in AI/ML, software engineering, and full-stack development.',
  'Participate in prestigious hackathons and innovation challenges, including the Smart India Hackathon.',
  'Pursue industry-recognized certifications in AI, cloud computing, and data analytics.',
  'Gain practical industry exposure through internships, collaborative projects, and research opportunities.',
  'Enhance leadership, communication, and networking skills through initiatives such as the Google Student Ambassador Program.',
];

export const PortfolioExtensionStubs: React.FC = () => {
  return (
    <div className="portfolio-body">
      <div className="portfolio-body__inner">
        <section id="overview" aria-labelledby="overview-heading">
          <div className="portfolio-divider">
            <span>01 // ABOUT ME</span>
            <span className="portfolio-divider__tag">
              ACADEMIC &amp; CAREER GOALS
            </span>
          </div>

          <div className="portfolio-intro-grid">
            <div className="about-aside">
              <h2 id="overview-heading" className="portfolio-intro__heading">
                About Me &amp; <span>Career</span> Goals.
              </h2>

              <p className="about-lead">
                My ambition is to build a strong academic foundation in Computer
                Science and Engineering while developing specialized expertise in
                Artificial Intelligence, Machine Learning, and Software
                Development. I aim to combine theoretical knowledge with
                practical experience to become a skilled and industry-ready
                technology professional.
              </p>

              <div className="about-vision">
                <div className="about-subhead">CAREER VISION</div>
                <p className="about-vision__copy">
                  My long-term vision is to establish myself as an AI/ML
                  engineer and technology innovator, contributing to meaningful
                  technological advancements. I aspire to develop scalable,
                  real-world solutions, gain experience in the global tech
                  industry, and eventually transform my own innovative ideas
                  into impactful technology-driven products and ventures.
                </p>
              </div>
            </div>

            <div className="about-milestones">
              <div className="about-subhead">KEY ACADEMIC MILESTONES</div>
              <ul className="about-milestones__list">
                {ACADEMIC_MILESTONES.map((milestone, idx) => (
                  <li key={milestone} className="about-milestone-row">
                    <span className="about-milestone-row__num">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="about-milestone-row__text">
                      {milestone}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

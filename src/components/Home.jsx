import Notes from './Notes';

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
};

const Home = (props) => {
  const {showAlert} = props;
  return (
    <div>
      <div className="nb-page">
        <section className="nb-hero">
          <p className="nb-eyebrow">{greeting()} 👋</p>
          <h1>Your notes, beautifully organised.</h1>
          <p>Capture ideas, colour-code them, pin what matters and find anything instantly.</p>
        </section>
      </div>
      <Notes showAlert={showAlert} />
    </div>

  )
}

export default Home

import Footer from "../components/Footer";
import Hero from "../components/Hero";
import Navbar from "../components/Navbar";
function Home(){
  return(
    <>
    <div className="home=page">
      <Navbar/>
      <Hero/>
      <Footer/>
    </div>
    </>
  )
}

export default Home;
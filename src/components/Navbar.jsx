
import { NavLink } from "react-router-dom";
import "../styles/Navbar.css";
const links=[
  {name:"Home",path:"/"},
  {name:"Merchs",path:"/merchs"},
  {name:"Works",path:"/works"},
  {name:"About",path:"/about"},
  {name:"Contact",path:"/contact"},
]
function Navbar(){
  return(
    <>
    <div className="navbar-page">
      <div className="nav-logo">
        <img
        src="./logo.svg"
        alt="Dreamaz Logo"
        />
      </div>
      <div className="navbar-links">
        {links.map((item)=>(
          <NavLink
          key={item.path}
          to={item.path}
          end={item.path==="/"}
          className={({isActive})=>
            isActive?"nav-link-active":"nav-link"
          }
          >
            {item.name}
          </NavLink>
        ))}
      </div>
      <div className="nav-button">
        <NavLink to="/login">
        login
        </NavLink>
      </div>
    </div>
    </>
  )
}

export default Navbar;
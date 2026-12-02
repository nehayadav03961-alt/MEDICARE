function Navbar() {
  return (
    <header className="navbar">
      <div className="logo">MediCare</div>
      <nav>
        <ul className="nav-links">
          <li><a href="#hero">Home</a></li>
          <li><a href="#features">Services</a></li>
          <li><a href="#doctors">Doctors</a></li>
          <li><a href="#booking">Book Appointment</a></li>
          <li><a href="#appointments-section">Appointments</a></li>
        </ul>
      </nav>
    </header>
  );
}

export default Navbar;
import React from "react";
import { Link } from "react-router-dom";

function Home() {
    return (
        <div>

            <h1>Hospital Management System</h1>

            <hr />

            <h2>Modules</h2>

            <ul>

                <li>
                    <Link to="/departments">
                        Departments
                    </Link>
                </li>


                <li>
                    <Link to="/doctors">
                        Doctors
                    </Link>
                </li>


                <li>
                    <Link to="/patients">
                        Patients
                    </Link>
                </li>


                <li>
                    <Link to="/appointments">
                        Appointments
                    </Link>
                </li>


                <li>
                    <Link to="/medicines">
                        Medicines
                    </Link>
                </li>


                <li>
                    <Link to="/prescriptions">
                        Prescriptions
                    </Link>
                </li>


            </ul>

        </div>
    );
}

export default Home;
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams, Link } from "react-router-dom";


function EditPrescription() {


    const { id } = useParams();
    const navigate = useNavigate();


    const [patient, setPatient] = useState("");
    const [doctor, setDoctor] = useState("");
    const [appointment, setAppointment] = useState("");

    const [medicines, setMedicines] = useState([]);

    const [notes, setNotes] = useState("");


    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [appointments, setAppointments] = useState([]);




    useEffect(() => {


        axios.get(
            `http://127.0.0.1:8000/prescription/${id}/`
        )

        .then((response)=>{


            setPatient(
                response.data.patient
            );

            setDoctor(
                response.data.doctor
            );

            setAppointment(
                response.data.appointment
            );


            setNotes(
                response.data.notes || ""
            );



            const medicineData = response.data.medicines.map((m)=>({

                medicine:
                    m.medicine?.id || m.medicine,

                medicine_name:
                    m.medicine?.name || "",

                dosage:
                    m.dosage,

                duration:
                    m.duration

            }));


            setMedicines(medicineData);


        })

        .catch((error)=>{

            console.log(error);

        });





        axios.get(
            "http://127.0.0.1:8000/list/"
        )

        .then((response)=>{

            setPatients(response.data);

        });




        axios.get(
            "http://127.0.0.1:8000/doctors/"
        )

        .then((response)=>{

            setDoctors(response.data);

        });





        axios.get(
            "http://127.0.0.1:8000/appointments/"
        )

        .then((response)=>{

            setAppointments(response.data);

        });



    },[id]);







    const handleMedicineChange = (index, field, value)=>{


        const updated = [...medicines];


        updated[index][field] = value;


        setMedicines(updated);


    };







    const addMedicine = ()=>{


        setMedicines([

            ...medicines,

            {
                medicine:"",
                dosage:"",
                duration:""
            }

        ]);


    };







    const removeMedicine = (index)=>{


        const updated = medicines.filter(
            (item,i)=>i !== index
        );


        setMedicines(updated);


    };








    const handleUpdate = ()=>{


        const updatedMedicines = medicines.map((m)=>(


            {

                medicine:
                    m.medicine?.id
                    ? m.medicine.id
                    : m.medicine,


                dosage:
                    m.dosage,


                duration:
                    m.duration

            }


        ));





        const data = {


            patient: patient,

            doctor: doctor,

            appointment: appointment,

            notes: notes,

            medicines: updatedMedicines


        };






        axios.put(

            `http://127.0.0.1:8000/prescription/update/${id}/`,

            data

        )


        .then(()=>{


            alert(
                "Prescription Updated Successfully"
            );


            navigate("/prescriptions");


        })


        .catch((error)=>{


            console.log(
                error.response?.data
            );


            alert(
                "Update Failed"
            );


        });



    };







    return (

        <div>


            <Link to="/prescriptions">

                <button>
                    Back
                </button>

            </Link>



            <br/><br/>


            <h2>
                Edit Prescription
            </h2>




            <select

                value={patient}

                onChange={(e)=>setPatient(e.target.value)}

            >

                <option value="">
                    Select Patient
                </option>


                {

                    patients.map((p)=>(

                        <option

                            key={p.id}

                            value={p.id}

                        >

                            {p.name}

                        </option>

                    ))

                }


            </select>





            <br/><br/>






            <select

                value={doctor}

                onChange={(e)=>setDoctor(e.target.value)}

            >

                <option value="">
                    Select Doctor
                </option>


                {

                    doctors.map((d)=>(

                        <option

                            key={d.id}

                            value={d.id}

                        >

                            {d.name}

                        </option>

                    ))

                }


            </select>






            <br/><br/>






            <select

                value={appointment}

                onChange={(e)=>setAppointment(e.target.value)}

            >

                <option value="">
                    Select Appointment
                </option>


                {

                    appointments.map((a)=>(

                        <option

                            key={a.id}

                            value={a.id}

                        >

                            Appointment #{a.id}

                        </option>

                    ))

                }


            </select>







            <br/><br/>





            <h3>
                Medicines
            </h3>






            {

                medicines.map((m,index)=>(


                    <div key={index}>


                        <input

                            type="text"

                            placeholder="Medicine ID"

                            value={m.medicine}

                            onChange={(e)=>

                                handleMedicineChange(

                                    index,

                                    "medicine",

                                    e.target.value

                                )

                            }

                        />





                        <input

                            type="text"

                            placeholder="Dosage"

                            value={m.dosage}

                            onChange={(e)=>

                                handleMedicineChange(

                                    index,

                                    "dosage",

                                    e.target.value

                                )

                            }

                        />






                        <input

                            type="text"

                            placeholder="Duration"

                            value={m.duration}

                            onChange={(e)=>

                                handleMedicineChange(

                                    index,

                                    "duration",

                                    e.target.value

                                )

                            }

                        />






                        <button

                            onClick={()=>removeMedicine(index)}

                        >

                            Remove

                        </button>




                        <br/><br/>


                    </div>


                ))

            }







            <button onClick={addMedicine}>

                + Add Medicine

            </button>






            <br/><br/>






            <textarea

                placeholder="Notes"

                value={notes}

                onChange={(e)=>setNotes(e.target.value)}

            />






            <br/><br/>






            <button onClick={handleUpdate}>

                Update

            </button>





        </div>


    );


}


export default EditPrescription;
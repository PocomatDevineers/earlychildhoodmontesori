import {Schema, model, Model} from "mongoose"

export interface ISchoolDetails{
    schoolName:string,
    schoolEmail:string,
    address:string,
    workingDays:string,
    openingTime:string,
    closingTime:string,
}


const SchoolDetailSchema=new Schema<ISchoolDetails>(
    {
        schoolName:{
            type: String,
            required: [true, "school name is required"],
            trim: true,
        },

        schoolEmail:{
            type: String,
            required: [true, "email is required"],
            trim: true,
        },
        address:{
            type: String,
            required: [true, "address is required"],
            trim: true,
        },

        workingDays:{
            type: String,
            required: [true, "working days is required"],
            trim: true,
        },

        openingTime:{
            type: String,
            required: [true, "opening time is required"],
            trim: true,
        },
        
        closingTime:{
            type: String,
            required: [true, "closing time is required"],
            trim: true,
        }


    }
)


const SchoolDetails:Model<ISchoolDetails>=model<ISchoolDetails>("SchoolDetail",SchoolDetailSchema);

export default SchoolDetails;
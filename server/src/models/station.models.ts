import mongoose,{ Schema,Document} from "mongoose";

export interface IStation extends Document{
    name : string;
    url : string;
    homepage? : string;
    favicon? : string;
    country? : string;
    countrycode : string;
    tags? : [string];
    votes : number;
    location : {
        type : "Point";
        coordinates : [number,number]
    }
}

const stationSchema=new Schema<IStation>({
    name : {
        type : String,
        required : true
    },
    url : {
        type : String,
        required : true
    },
    homepage : {
        type : String
    },
    favicon : {
        type : String
    },
    country : {
        type : String,
        index : true
    },
    countrycode : {
        type : String,
        required : true,
        index : true
    },
    tags : {
        type : [String]
    },
    votes : {
        type : Number,
        default : 0
    },
    location : {
        type : {
            type : String,
            enum : ['Point'],
            default : 'Point'
        },
        coordinates : {
            type : [Number],
            required : true
        }
    }
},{timestamps : true})

stationSchema.index({location : '2dsphere'})

export const Station=mongoose.model('Station',stationSchema)
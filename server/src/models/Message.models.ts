import mongoose,{ Document,Schema} from "mongoose";

export interface IMessage extends Document{
    stationId : mongoose.Types.ObjectId;
    userName : string;
    avatarUrl? : string;
    message : string;
    createdAt : string;
    userId : string;
}

const messageSchema=new Schema<IMessage>({
    stationId : {
        type : Schema.Types.ObjectId,
        required : true,
        ref : 'Station',
        index : true
    },
    userName : {
        type : String,
        required : true,
        trim : true,
        default : 'Anonymous Listener'
    },
    avatarUrl : {
        type : String
    },
    message : {
        type : String,
        maxlength : 500,
        required : true,
        trim : true
    },
    userId : {
        type : String,
        required : true
    }
},{timestamps : true})
messageSchema.index({ stationId: 1, createdAt: -1 });
messageSchema.index({ createdAt: 1 }, { expireAfterSeconds: 86400 });
export const Message=mongoose.model<IMessage>('Message',messageSchema)
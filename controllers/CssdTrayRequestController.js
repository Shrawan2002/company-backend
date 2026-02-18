const TrayRequestModel = require("../models/CssdTrayRequestModel");


exports.createTrayRequest = async (req, res) => {
    try {
        const latestTrayRequest = await TrayRequestModel.findOne().sort({ req_no: -1 });
        const nextReqNo = latestTrayRequest ? latestTrayRequest.req_no + 1 : 1;
        const data = await TrayRequestModel.create({
            ...req.body,
            req_no: nextReqNo,
            status: "active",
            createdAt: new Date(),
        });

        res.status(200).json({ success: true, data });
    } catch (err) {
        console.error(err);
        res.status(400).send("Failed to create Tray Request");
    }
};

exports.getAllTrayRequest = async (req, res) => {
    try {
        const data = await TrayRequestModel.aggregate([
            {
                $lookup: {
                    from: 'patientregisterations',
                    localField: 'uhid',
                    foreignField: 'uhid',
                    as: 'patientInfo'
                }
            },
            {
                $unwind: {
                    path: '$patientInfo',
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    from: 'indoorregisterations',
                    localField: 'ipd_no',
                    foreignField: 'ipd_no',
                    as: 'patientIpdInfo'
                }
            },
            {
                $unwind: {
                    path: '$patientIpdInfo',
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    from: 'roommasters',
                    localField: 'patientIpdInfo.consultant_detail.room',
                    foreignField: '_id',
                    as: 'roomInfo'
                }
            },
            {
                $unwind: {
                    path: '$roomInfo',
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    from: 'wardmasters',
                    localField: 'roomInfo.ward',
                    foreignField: '_id',
                    as: 'wardInfo'
                }
            },
            {
                $unwind: {
                    path: '$wardInfo',
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    from: 'doctors',
                    localField: 'patientIpdInfo.consultant_detail.doctor',
                    foreignField: '_id',
                    as: 'patientIpdInfo.doctorInfo'
                }
            },
            {
                $unwind: {
                    path: '$patientIpdInfo.doctorInfo',
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    from: 'sponsors',
                    localField: 'patientInfo.sponsor',
                    foreignField: '_id',
                    as: 'patientInfo.sponsorInfo'
                }
            },
            {
                $unwind: {
                    path: '$patientInfo.sponsorInfo',
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $project: {
                    _id: 1,
                    ipd_no: 1,
                    date: 1,
                    time: 1,
                    req_no: 1,
                    uhid: 1,
                    items: 1,
                    authorize: 1,
                    status: 1,
                    createdAt: 1,
                    'patientInfo.name_suffix': 1,
                    'patientInfo.first_name': 1,
                    'patientInfo.last_name': 1,
                    'patientInfo.consultant': 1,
                    'patientInfo.gender': 1,
                    'patientInfo.sponsor': 1,
                    'patientInfo.dob': 1,
                    'patientIpdInfo.consultant_detail': 1,
                    'patientIpdInfo.room': 1,
                    'roomInfo.bed_no': 1,
                    'wardInfo': 1,
                    'patientIpdInfo.doctorInfo.name': 1,
                    'patientInfo.sponsorInfo.name': 1,
                    'roomInfo.room_no': 1,

                }
            }
        ]);

        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.error(err);
        res.status(400).send(err.message);
    }
};

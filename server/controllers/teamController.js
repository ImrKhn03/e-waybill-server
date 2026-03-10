import Company from '../models/Company.js';

// Get company/team settings for current team
export const getTeamSettings = async (ctx) => {
    const teamId = ctx.state.team;
    let company = await Company.findOne({ team: teamId });

    ctx.body = {
        success: true,
        data: company || null
    };
};

// Create or update company/team settings
export const updateTeamSettings = async (ctx) => {
    const teamId = ctx.state.team;
    const { name, gstin, stateCode, address, phone, pincode, email } = ctx.request.body;

    let company = await Company.findOne({ team: teamId });

    if (company) {
        if (name !== undefined) company.name = name;
        if (gstin !== undefined) company.gstin = gstin;
        if (stateCode !== undefined) company.stateCode = stateCode;
        if (address !== undefined) company.address = address;
        if (phone !== undefined) company.phone = phone;
        if (pincode !== undefined) company.pincode = pincode;
        if (email !== undefined) company.email = email;
        await company.save();
    } else {
        company = await Company.create({
            team: teamId,
            name: name || '',
            gstin: gstin || '',
            stateCode: stateCode || '',
            address: address || '',
            phone: phone || '',
            pincode: pincode || '',
            email: email || ''
        });
    }

    ctx.body = {
        success: true,
        message: 'Team settings saved successfully',
        data: company
    };
};

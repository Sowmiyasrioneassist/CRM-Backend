const LeadModel = require('../models/lead.model');

class LeadService {
    // --- Personal ---
    async saveLeadPersonal(data) {
        const safeVal = (val, type = 'text') => {
            if (val === undefined || val === null || val === '') return null;
            if (type === 'int') {
                const num = Number(val);
                return isNaN(num) ? null : num;
            }
            return val;
        };

        const firstnamePart = (data.firstname || "").substring(0, 4);
        const mobilePart = (data.mobilenumber || "").slice(-4);
        const generatedPassword = `${firstnamePart}@${mobilePart}`;

        const values = [
            safeVal(data.firstname), safeVal(data.lastname), safeVal(data.mobilenumber), safeVal(data.locationid, 'int'),
            safeVal(data.email), safeVal(data.dateofbirth), safeVal(data.pannumber), safeVal(data.aadharnumber),
            safeVal(data.presentaddress), safeVal(data.pincode), safeVal(data.permanentaddress), safeVal(data.gender),
            safeVal(data.materialstatus), safeVal(data.noofdependent, 'int'), safeVal(data.educationalqualification),
            safeVal(data.type), safeVal(data.status, 'int'), safeVal(data.referencename), safeVal(data.organizationid, 'int'),
            safeVal(data.createdon), safeVal(data.connectorid, 'int'), safeVal(data.createdby), safeVal(data.productname),
            safeVal(data.remarks), safeVal(data.connectorcontactid, 'int'), safeVal(data.extcustomerid, 'int'), safeVal(data.contacttype),
        ];

        const contact = await LeadModel.insertPersonal(values);
        return { contact, generatedPassword };
    }

    async getLeadPersonalList(query) {
        let { firstname, mobilenumber, page = 1, limit = 10 } = query;
        page = parseInt(page, 10) || 1;
        limit = parseInt(limit, 10) || 10;
        if (limit > 100) limit = 100;

        const conditions = [];
        const values = [];
        let idx = 1;

        if (firstname) {
            conditions.push(`LOWER(firstname) LIKE LOWER($${idx})`);
            values.push(`%${firstname}%`);
            idx += 1;
        }
        if (mobilenumber) {
            conditions.push(`mobilenumber LIKE $${idx}`);
            values.push(`%${mobilenumber}%`);
            idx += 1;
        }

        const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
        const offset = (page - 1) * limit;
        values.push(limit);
        values.push(offset); // idx+1

        const dataQuery = `SELECT * FROM leadpersonaldetails ${whereClause} ORDER BY id DESC LIMIT $${idx} OFFSET $${idx + 1}`;
        const countQuery = `SELECT COUNT(*) FROM leadpersonaldetails ${whereClause}`;

        const { dataRows, count } = await LeadModel.selectPersonalList(dataQuery, countQuery, values, values.slice(0, idx - 1));

        return { total: parseInt(count, 10), page, limit, data: dataRows };
    }

    async getLeadPersonalById(id) {
        return await LeadModel.selectPersonalById(id);
    }

    async updateLeadPersonal(id, data) {
        const cols = [
            'firstname', 'lastname', 'mobilenumber', 'locationid', 'email', 'dateofbirth',
            'pannumber', 'aadharnumber', 'presentaddress', 'pincode', 'permanentaddress',
            'gender', 'materialstatus', 'noofdependent', 'educationalqualification', 'type',
            'status', 'referencename', 'organizationid', 'createdon', 'connectorid',
            'createdby', 'productname', 'remarks', 'connectorcontactid', 'extcustomerid', 'contacttype'
        ];
        const values = [];
        const sets = [];
        cols.forEach((c, i) => {
            sets.push(`${c} = COALESCE($${i + 1}, ${c})`);
            values.push(data[c]);
        });
        values.push(id);
        const query = `UPDATE leadpersonaldetails SET ${sets.join(', ')} WHERE id=$${values.length} RETURNING *`;
        return await LeadModel.updatePersonal(query, values);
    }

    // --- Occupation ---
    async saveOccupation(data) {
        const { leadpersonal, occupation, incometype, companyname, companyaddress, designation, joiningdate, officetelephonenumber, companygstinnumber, incomeamount } = data;
        const processedJoiningDate = joiningdate && joiningdate.trim() !== '' ? joiningdate : null;
        return await LeadModel.insertOccupation([leadpersonal, occupation, incometype, companyname, companyaddress, designation, processedJoiningDate, officetelephonenumber, companygstinnumber, incomeamount]);
    }

    async updateOccupation(id, data) {
        const { leadpersonal, occupation, incometype, companyname, companyaddress, designation, joiningdate, officetelephonenumber, companygstinnumber, incomeamount } = data;
        const processedJoiningDate = joiningdate && joiningdate.trim() !== '' ? joiningdate : null;
        return await LeadModel.updateOccupation([leadpersonal, occupation, incometype, companyname, companyaddress, designation, processedJoiningDate, officetelephonenumber, companygstinnumber, incomeamount, id]);
    }

    async getOccupationByLeadPersonal(leadpersonal) {
        return await LeadModel.selectOccupationByLead(leadpersonal);
    }

    // --- Bank ---
    async saveBank(data) {
        const { leadpersonal, bankname, branch, ifsccode, accountnumber } = data;
        return await LeadModel.insertBank([leadpersonal, bankname, branch, ifsccode, accountnumber]);
    }

    async updateBank(id, data) {
        const { leadpersonal, bankname, branch, ifsccode, accountnumber } = data;
        return await LeadModel.updateBank([leadpersonal, bankname, branch, ifsccode, accountnumber, id]);
    }

    async getBankByLeadPersonal(leadpersonal) {
        return await LeadModel.selectBankByLead(leadpersonal);
    }

    // --- Loan History ---
    async saveLoanHistory(data) {
        const { leadpersonal, loantype, roi, loanamount, bankname, branchname, disbursementdate, tenure } = data;
        const processedDisbursementDate = disbursementdate && disbursementdate.trim() !== '' ? disbursementdate : null;
        return await LeadModel.insertLoanHistory([leadpersonal, loantype, roi, loanamount, bankname, branchname, processedDisbursementDate, tenure]);
    }

    async updateLoanHistory(id, data) {
        const { leadpersonal, loantype, roi, loanamount, bankname, branchname, disbursementdate, tenure } = data;
        const processedDisbursementDate = disbursementdate && disbursementdate.trim() !== '' ? disbursementdate : null;
        return await LeadModel.updateLoanHistory([leadpersonal, loantype, roi, loanamount, bankname, branchname, processedDisbursementDate, tenure, id]);
    }

    async getLoanHistoryByLeadPersonal(leadpersonal) {
        return await LeadModel.selectLoanHistoryByLead(leadpersonal);
    }

    // --- Track ---
    async saveTrackHistory(data) {
        const historyFields = ['tracknumber', 'leadid', 'appoinmentdate', 'status', 'notes', 'isdirectmeet', 'createon', 'contactfollowedby', 'leadfollowedby'];
        const placeholders = historyFields.map((_, idx) => `$${idx + 1}`).join(', ');
        const values = historyFields.map((col) => (col in data ? data[col] : null));

        const query = `INSERT INTO leadtrackhistorydetails (${historyFields.join(', ')}) VALUES (${placeholders}) RETURNING *`;
        const newRecord = await LeadModel.insertTrackHistory(query, values);

        if (newRecord.status && newRecord.leadid) {
            LeadModel.updateStatus(newRecord.leadid, newRecord.status).catch(e => console.error(e));
        }
        return newRecord;
    }

    async saveTrackDetails(data) {
        const fields = [
            'leadid', 'appoinmentdate', 'status', 'notes', 'isdirectmeet', 'occupationtype', 'loantype', 'desireloanamount', 'tenure', 'preferedbank', 'cibilscore', 'incometype', 'incomeamount', 'isidproof', 'isageproof', 'isaddessproof', 'iscreditcardstatement', 'isexistingloantrack', 'iscurrentaccountstatement', 'isstabilityproof', 'isbankstatement', 'ispayslip', 'isform16', 'isbusinessproof', 'isitr', 'isgststatement', 'isencumbrancecertificate', 'istitledeed', 'isparentdeed', 'islayoutplan', 'isregulationorder', 'isbuildingpermit', 'ispropertytax', 'ispatta', 'isconstructionagreement', 'issaleagreement', 'isapf', 'isudsregistration', 'isrcbook', 'bankname', 'applicationnumber', 'logindate', 'loginvalue', 'sanctionroi', 'sanctiontenure', 'sanctionletter', 'sanctionvalue', 'sanctiondate', 'psdcondition', 'islegal', 'istechnical', 'legalreport', 'technicalreport', 'ispsdconditionverified', 'modifyon', 'contactfollowedby', 'leadfollowedby', 'isnoresponse', 'organizationid', 'payoutpercent', 'ispaid', 'connectorcontactid', 'disbursementamount', 'customername', 'datastrength', 'compname', 'compcat', 'custsegment'
        ];
        const placeholders = fields.map((_, idx) => `$${idx + 1}`).join(', ');
        const values = fields.map((col) => (col in data ? data[col] : null));

        const query = `INSERT INTO leadtrackdetails (${fields.join(', ')}) VALUES (${placeholders}) RETURNING *`;
        const newRecord = await LeadModel.insertTrackDetails(query, values);

        // History insert
        // Note: this history insert logic is manual here, not reused saveTrackHistory because of field mapping?
        // Actually I can reuse saveTrackHistory if I map the fields?
        // But history insert in saveTrackHistory uses req.body fields directly. Here we use values from newRecord.
        // I'll keep explicit query for history here to be safe, but use Model.
        const historyQuery = `INSERT INTO leadtrackhistorydetails (tracknumber, leadid, appoinmentdate, status, notes, isdirectmeet, createon, contactfollowedby, leadfollowedby) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`;
        const historyValues = [newRecord.tracknumber, newRecord.leadid, newRecord.appoinmentdate, newRecord.status, newRecord.notes, newRecord.isdirectmeet, new Date(), newRecord.contactfollowedby, newRecord.leadfollowedby];
        LeadModel.insertTrackHistory(historyQuery, historyValues).catch(e => console.error(e));

        // Status update
        LeadModel.updateStatus(newRecord.leadid, newRecord.status).catch(e => console.error(e));

        return newRecord;
    }

    async updateTrackDetails(tracknumber, data) {
        const fields = [
            'leadid', 'appoinmentdate', 'status', 'notes', 'isdirectmeet', 'occupationtype', 'loantype', 'desireloanamount', 'tenure', 'preferedbank', 'cibilscore', 'incometype', 'incomeamount', 'isidproof', 'isageproof', 'isaddessproof', 'iscreditcardstatement', 'isexistingloantrack', 'iscurrentaccountstatement', 'isstabilityproof', 'isbankstatement', 'ispayslip', 'isform16', 'isbusinessproof', 'isitr', 'isgststatement', 'isencumbrancecertificate', 'istitledeed', 'isparentdeed', 'islayoutplan', 'isregulationorder', 'isbuildingpermit', 'ispropertytax', 'ispatta', 'isconstructionagreement', 'issaleagreement', 'isapf', 'isudsregistration', 'isrcbook', 'bankname', 'applicationnumber', 'logindate', 'loginvalue', 'sanctionroi', 'sanctiontenure', 'sanctionletter', 'sanctionvalue', 'sanctiondate', 'psdcondition', 'islegal', 'istechnical', 'legalreport', 'technicalreport', 'ispsdconditionverified', 'modifyon', 'contactfollowedby', 'leadfollowedby', 'isnoresponse', 'organizationid', 'payoutpercent', 'ispaid', 'connectorcontactid', 'disbursementamount', 'customername', 'datastrength', 'compname', 'compcat', 'custsegment'
        ];
        const setClauses = [];
        const values = [];
        fields.forEach((col) => {
            if (col in data) {
                values.push(data[col]);
                setClauses.push(`${col} = $${values.length}`);
            }
        });

        if (setClauses.length === 0) throw new Error('No fields provided to update');
        values.push(tracknumber);

        const query = `UPDATE leadtrackdetails SET ${setClauses.join(', ')} WHERE tracknumber = $${values.length} RETURNING *`;
        const updatedRecord = await LeadModel.updateTrackDetails(query, values);
        if (!updatedRecord) return null;

        // History
        const historyQuery = `INSERT INTO leadtrackhistorydetails (tracknumber, leadid, appoinmentdate, status, notes, isdirectmeet, createon, contactfollowedby, leadfollowedby) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`;
        const historyValues = [updatedRecord.tracknumber, updatedRecord.leadid, updatedRecord.appoinmentdate, updatedRecord.status, updatedRecord.notes, updatedRecord.isdirectmeet, new Date(), updatedRecord.contactfollowedby, updatedRecord.leadfollowedby];
        LeadModel.insertTrackHistory(historyQuery, historyValues).catch(e => console.error(e));

        // Status update
        LeadModel.updateStatus(updatedRecord.leadid, updatedRecord.status).catch(e => console.error(e));

        return updatedRecord;
    }

    async getCallHistory(tracknumber) {
        return await LeadModel.selectCallHistory(tracknumber);
    }

    async getTrackDetails(tracknumber) {
        return await LeadModel.selectTrackDetails(tracknumber);
    }
}

module.exports = new LeadService();

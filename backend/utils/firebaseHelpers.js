const convertTimestamps = (data) => {
    if (!data) return data;

    const converted = { ...data };

    if (converted.createdAt?.toDate) {
        converted.createdAt = converted.createdAt.toDate().toISOString();
    }

    if (converted.updatedAt?.toDate) {
        converted.updatedAt = converted.updatedAt.toDate().toISOString();
    }

    return converted;
};

const docToObject = (doc) => {
    if (!doc.exists) return null;

    const data = doc.data();
    return {
        id: doc.id,
        ...convertTimestamps(data)
    };
};

module.exports = {
    convertTimestamps,
    docToObject
};

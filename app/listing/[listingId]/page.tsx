
'use client'

const data = {
    "listingId": "mock-listing-1",
    "userId": "mock-user-1",
    "createdAt": "2026-10-09T18:00:00Z",
    "monthlyRentPrice": 950,
    "leaseTitle": "Private Room Near Campus",
    "leaseDescription": "Private bedroom available in a shared apartment near campus.",
    "subleaseDurationMonths": 6,
    "unitType": "Apartment",
    "livingSpaceType": "PrivateSpace",
    "additionalRoomCount": 2,
    "subleasedRoomCount": 1,
    "tenantCount": 2,
    "unitStatus": "Available",
    "address": {
        "street": "123 College Ave",
        "city": "Indianapolis",
        "state": "IN",
        "zipCode": "46202"
    },
    "amenities": {
        "freeWifi": true,
        "freeParking": false,
        "petFriendly": false,
        "washer": true,
        "dryer": true,
        "cookingSpace": true
    },
    "images": [
        "mock-listing-image.jpg"
    ]
}


const showIsIncluded = (
    <p className="text-(--dark-section)">Yes · Included</p>
);

const showIsNotIncluded = (
    <p className="text-[#66717E]">No · Not Included</p>
);

import roomImage from "../../roomForRent.jpg";
export default function ListingDetails() {


    return (
        <>
            <div className="bg-background flex-row w-280 items-center justify-center mx-auto ">



                <div className="mx-auto w-full max-w-280 px-4 pt-1">
                    <h1 >{data.leaseTitle}</h1>
                    <p className="text-[#66716E]"> {data.leaseDescription}</p>
                </div>

                <img src={roomImage.src} alt="room-1" className="mx-auto mt-6 mb-3 h-90 w-full max-w-190 rounded-2xl object-cover"></img>

                <div className="mb-10  flex items-center justify-between">

                    <button className="inline-flex items-center gap-2 justify-center rounded-full bg-white px-4 py-2 font-semibold text-(--dark-section) w-26.75">
                        <span>←</span>
                        Previous
                    </button>

                    <button className="inline-flex items-center gap-2 justify-center rounded-full bg-white px-4 py-2 font-semibold text-(--dark-section) w-26.75">
                        Next
                        <span>→</span>
                    </button>
                </div>


                <section className="card-container my-3">
                    <div>
                        <h2 className="text-4xl font-bold text-(--dark-section)">Listing Details</h2>
                        <p className="mt-1 text-[#66716E]">The essentials about this sublease</p>
                    </div>

                    <div className="mt-6 space-y-6">
                        <div className="space-y-1">
                            <p className="text-(--dark-section)">Lease Title</p>
                            <p className="text-[17px]">{data.leaseTitle}</p>
                        </div>

                        <div className="space-y-1">
                            <p className="text-(--dark-section)">Lease Description</p>
                            <p className="text-[17px]">{data.leaseDescription}</p>
                        </div>

                        <div className="grid gap-6 sm:grid-cols-2">
                            <div className="space-y-1">
                                <p className="text-(--dark-section)">Monthly Rent</p>
                                <p className="text-[17px]">${data.monthlyRentPrice} USD / Month</p>
                                <p className="pt-1 text-[#66716E]">Rent for the space being subleased, per month.</p>
                            </div>

                            <div className="space-y-1">
                                <p className="text-(--dark-section)">Sublease Duration</p>
                                <p className="text-[17px]">{data.subleaseDurationMonths} Months</p>
                            </div>
                        </div>
                    </div>
                </section>


                <section className="card-container my-3">
                    <h2 className="text-4xl font-bold text-(--dark-section)">Space Details</h2>
                    <p className="mt-1 text-[#66716E]">The space and who it’s shared with.</p>

                    <div className="mt-6 space-y-6">
                        <div className="space-y-1">
                            <p className="text-(--dark-section)">Unit Type</p>
                            <p className="text-[17px]">{data.unitType}</p>
                        </div>

                        <div className="space-y-1">
                            <p className="text-(--dark-section)">Living Space Type</p>
                            <p className="text-[17px]">{data.livingSpaceType}</p>
                        </div>

                        <div className="space-y-6">
                            <div className="grid gap-6 sm:grid-cols-2">
                                <div className="space-y-1">
                                    <p className="text-(--dark-section)">Rooms Being Subleased</p>
                                    <p className="text-[#66716E]">Rooms offered in this listing.</p>
                                </div>
                                <div className="space-y-1 text-right font-semibold text-[17px]">
                                    <p>{data.subleasedRoomCount}</p>
                                </div>

                                <div className="space-y-1">
                                    <p className="text-(--dark-section)">Additional Rooms</p>
                                    <p className="text-[#66716E]">Other rooms in the unit, beyond the room being offered.</p>
                                </div>
                                <div className="space-y-1 text-right font-semibold text-[17px]">
                                    <p>{data.additionalRoomCount}</p>
                                </div>

                                <div>
                                    <p className="text-(--dark-section)">Current Other Tenants</p>
                                    <p className="text-[#66716E]">Other people currently living in the entire unit, not including the lister.</p>
                                </div>
                                <div className="space-y-1 text-right font-semibold text-[17px]">
                                    <p>{data.tenantCount}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>


                <section className="card-container my-3">
                    <h2 className="text-4xl font-bold text-(--dark-section)">Property Address</h2>
                    <p className="mt-1 text-[#66716E]">Where the space is located.</p>

                    <div className="mt-6 space-y-6">
                        <div className="space-y-1">
                            <p className="text-(--dark-section)">Street Address</p>
                            <p className="text-[17px]">{data.address.street}</p>
                        </div>

                        <div className="grid gap-6 sm:grid-cols-3">
                            <div className="space-y-1">
                                <p className="text-(--dark-section)">City</p>
                                <p className="text-[17px]">{data.address.city}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-(--dark-section)">State</p>
                                <p className="text-[17px]">{data.address.state}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-(--dark-section)">ZIP Code</p>
                                <p className="text-[17px]">{data.address.zipCode}</p>
                            </div>
                        </div>
                    </div>
                </section>


                <section className="card-container my-3">
                    <h2 className="text-4xl font-bold text-(--dark-section)">Amenities</h2>
                    <p className="mt-1 text-[#66716E]">What’s included — and what isn’t.</p>

                    <div className="mt-6 grid gap-6 sm:grid-cols-3">
                        <div className="space-y-1">
                            <p className="text-(--dark-section)">Free Wi-Fi</p>
                            <p>{data.amenities.freeWifi ? showIsIncluded : showIsNotIncluded}</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-(--dark-section)">Free Parking</p>
                            <p>{data.amenities.freeParking ? showIsIncluded : showIsNotIncluded}</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-(--dark-section)">Pet Friendly</p>
                            <p>{data.amenities.petFriendly ? showIsIncluded : showIsNotIncluded}</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-(--dark-section)">Washer</p>
                            <p>{data.amenities.washer ? showIsIncluded : showIsNotIncluded}</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-(--dark-section)">Dryer</p>
                            <p>{data.amenities.dryer ? showIsIncluded : showIsNotIncluded}</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-(--dark-section)">Cooking Space</p>
                            {data.amenities.cookingSpace ? showIsIncluded : showIsNotIncluded}
                        </div>
                    </div>
                </section>
            </div >
        </>
    )

}

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title CertificateRegistry
 * @dev Decentralized Academic Document Registry for forgery detection and verification
 * using SHA-256 cryptographic hashing.
 */
contract CertificateRegistry {
    // Enum representing status of certificate
    enum Status {
        ACTIVE,
        REVOKED
    }

    struct Certificate {
        string certificateId;
        string documentHash;
        address issuer;
        uint256 timestamp;
        Status status;
    }

    // Owner of the contract
    address public owner;

    // Authorized issuers mapping
    mapping(address => bool) public authorizedIssuers;

    // Mapping from certificateId to Certificate
    mapping(string => Certificate) private certificates;

    // List of all certificate IDs for enumeration
    string[] public certificateIds;

    // Events
    event CertificateRegistered(
        string indexed certificateIdIndex,
        string certificateId,
        string documentHash,
        address indexed issuer,
        uint256 timestamp
    );

    event CertificateRevoked(
        string indexed certificateIdIndex,
        string certificateId,
        address indexed issuer,
        uint256 timestamp
    );

    event IssuerAuthorized(address indexed issuer);
    event IssuerRevoked(address indexed issuer);

    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "Only contract owner can perform this action");
        _;
    }

    modifier onlyIssuer() {
        require(
            msg.sender == owner || authorizedIssuers[msg.sender],
            "Only authorized issuer can perform this action"
        );
        _;
    }

    constructor() {
        owner = msg.sender;
        authorizedIssuers[msg.sender] = true;
    }

    /**
     * @dev Authorize a new issuer address
     */
    function authorizeIssuer(address _issuer) external onlyOwner {
        require(_issuer != address(0), "Invalid address");
        authorizedIssuers[_issuer] = true;
        emit IssuerAuthorized(_issuer);
    }

    /**
     * @dev Revoke an authorized issuer
     */
    function revokeIssuer(address _issuer) external onlyOwner {
        require(_issuer != owner, "Cannot revoke contract owner");
        authorizedIssuers[_issuer] = false;
        emit IssuerRevoked(_issuer);
    }

    /**
     * @dev Register a new academic certificate with its SHA-256 document hash
     */
    function registerCertificate(
        string memory _certificateId,
        string memory _documentHash
    ) external onlyIssuer {
        require(bytes(_certificateId).length > 0, "Certificate ID cannot be empty");
        require(bytes(_documentHash).length > 0, "Document hash cannot be empty");
        require(
            bytes(certificates[_certificateId].certificateId).length == 0,
            "Certificate already registered"
        );

        certificates[_certificateId] = Certificate({
            certificateId: _certificateId,
            documentHash: _documentHash,
            issuer: msg.sender,
            timestamp: block.timestamp,
            status: Status.ACTIVE
        });

        certificateIds.push(_certificateId);

        emit CertificateRegistered(
            _certificateId,
            _certificateId,
            _documentHash,
            msg.sender,
            block.timestamp
        );
    }

    /**
     * @dev Check if a certificate exists in the registry
     */
    function certificateExists(string memory _certificateId) public view returns (bool) {
        return bytes(certificates[_certificateId].certificateId).length > 0;
    }

    /**
     * @dev Retrieve on-chain certificate data by certificate ID
     */
    function getCertificate(string memory _certificateId)
        external
        view
        returns (
            string memory certificateId,
            string memory documentHash,
            address issuer,
            uint256 timestamp,
            Status status
        )
    {
        require(certificateExists(_certificateId), "Certificate does not exist");
        Certificate memory cert = certificates[_certificateId];
        return (
            cert.certificateId,
            cert.documentHash,
            cert.issuer,
            cert.timestamp,
            cert.status
        );
    }

    /**
     * @dev Verify certificate integrity by comparing computed hash with on-chain hash
     */
    function verifyCertificate(
        string memory _certificateId,
        string memory _documentHash
    )
        external
        view
        returns (
            bool exists,
            bool isHashMatch,
            Status status,
            string memory onChainHash,
            address issuer,
            uint256 timestamp
        )
    {
        if (!certificateExists(_certificateId)) {
            return (false, false, Status.ACTIVE, "", address(0), 0);
        }

        Certificate memory cert = certificates[_certificateId];
        bool hashMatch = keccak256(abi.encodePacked(cert.documentHash)) ==
            keccak256(abi.encodePacked(_documentHash));

        return (
            true,
            hashMatch,
            cert.status,
            cert.documentHash,
            cert.issuer,
            cert.timestamp
        );
    }

    /**
     * @dev Revoke an existing certificate
     */
    function revokeCertificate(string memory _certificateId) external onlyIssuer {
        require(certificateExists(_certificateId), "Certificate does not exist");
        Certificate storage cert = certificates[_certificateId];
        require(cert.status != Status.REVOKED, "Certificate is already revoked");

        cert.status = Status.REVOKED;

        emit CertificateRevoked(
            _certificateId,
            _certificateId,
            msg.sender,
            block.timestamp
        );
    }

    /**
     * @dev Get total count of registered certificates
     */
    function getTotalCertificates() external view returns (uint256) {
        return certificateIds.length;
    }
}

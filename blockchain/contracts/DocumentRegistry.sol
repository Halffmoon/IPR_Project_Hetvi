// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title DocumentRegistry
 * @dev Blockchain-based Document Management System with multi-user approval
 */
contract DocumentRegistry {
    
    // ============================================================
    // STRUCTS
    // ============================================================
    
    struct Document {
        uint256 id;
        string name;
        string description;
        string documentNo;
        string ipfsHash;
        address owner;
        address[] approvers;
        bool completed;
        uint256 timestamp;
        uint256 approvalCount;
    }

    // ============================================================
    // STATE VARIABLES
    // ============================================================
    
    uint256 private documentCounter;
    
    // docId => Document
    mapping(uint256 => Document) private documents;
    
    // docId => approver address => has approved
    mapping(uint256 => mapping(address => bool)) private hasApproved;
    
    // address => list of docIds they are involved in (owner or approver)
    mapping(address => uint256[]) private userDocuments;
    
    // ============================================================
    // EVENTS
    // ============================================================
    
    event DocumentCreated(
        uint256 indexed docId,
        address indexed owner,
        string name,
        string documentNo,
        uint256 timestamp
    );
    
    event DocumentApproved(
        uint256 indexed docId,
        address indexed approver,
        uint256 approvalCount,
        uint256 totalApprovers
    );
    
    event DocumentCompleted(
        uint256 indexed docId,
        string name,
        uint256 timestamp
    );

    // ============================================================
    // MODIFIERS
    // ============================================================
    
    modifier documentExists(uint256 _docId) {
        require(_docId > 0 && _docId <= documentCounter, "Document does not exist");
        _;
    }
    
    modifier onlyParticipant(uint256 _docId) {
        require(
            _isParticipant(_docId, msg.sender),
            "Not authorized: you are not a participant of this document"
        );
        _;
    }
    
    modifier onlyApprover(uint256 _docId) {
        require(
            _isApprover(_docId, msg.sender),
            "Not authorized: you are not an approver of this document"
        );
        _;
    }
    
    modifier notAlreadyApproved(uint256 _docId) {
        require(
            !hasApproved[_docId][msg.sender],
            "You have already approved this document"
        );
        _;
    }
    
    modifier notCompleted(uint256 _docId) {
        require(
            !documents[_docId].completed,
            "Document is already fully approved"
        );
        _;
    }

    // ============================================================
    // MAIN FUNCTIONS
    // ============================================================
    
    /**
     * @dev Create a new document record on blockchain
     * @param _name Document name
     * @param _description Document description
     * @param _documentNo Unique document number
     * @param _ipfsHash IPFS content hash of the document
     * @param _approvers List of Ethereum addresses required to approve
     */
    function createDocument(
        string memory _name,
        string memory _description,
        string memory _documentNo,
        string memory _ipfsHash,
        address[] memory _approvers
    ) external returns (uint256) {
        require(bytes(_name).length > 0, "Document name cannot be empty");
        require(bytes(_ipfsHash).length > 0, "IPFS hash cannot be empty");
        require(_approvers.length > 0, "At least one approver required");
        
        documentCounter++;
        uint256 newDocId = documentCounter;
        
        Document storage doc = documents[newDocId];
        doc.id = newDocId;
        doc.name = _name;
        doc.description = _description;
        doc.documentNo = _documentNo;
        doc.ipfsHash = _ipfsHash;
        doc.owner = msg.sender;
        doc.approvers = _approvers;
        doc.completed = false;
        doc.timestamp = block.timestamp;
        doc.approvalCount = 0;
        
        // Track this document for the owner
        userDocuments[msg.sender].push(newDocId);
        
        // Track this document for each approver
        for (uint256 i = 0; i < _approvers.length; i++) {
            require(_approvers[i] != address(0), "Invalid approver address");
            require(_approvers[i] != msg.sender, "Owner cannot be an approver");
            userDocuments[_approvers[i]].push(newDocId);
        }
        
        emit DocumentCreated(newDocId, msg.sender, _name, _documentNo, block.timestamp);
        
        return newDocId;
    }
    
    /**
     * @dev Approve a document (only callable by designated approvers)
     * @param _docId The document ID to approve
     */
    function approveDocument(uint256 _docId)
        external
        documentExists(_docId)
        onlyApprover(_docId)
        notAlreadyApproved(_docId)
        notCompleted(_docId)
    {
        hasApproved[_docId][msg.sender] = true;
        documents[_docId].approvalCount++;
        
        uint256 approvalCount = documents[_docId].approvalCount;
        uint256 totalApprovers = documents[_docId].approvers.length;
        
        emit DocumentApproved(_docId, msg.sender, approvalCount, totalApprovers);
        
        // Check if all approvers have signed
        if (approvalCount == totalApprovers) {
            documents[_docId].completed = true;
            emit DocumentCompleted(_docId, documents[_docId].name, block.timestamp);
        }
    }
    
    // ============================================================
    // VIEW FUNCTIONS
    // ============================================================
    
    /**
     * @dev Get document details (only for participants)
     */
    function getDocument(uint256 _docId)
        external
        view
        documentExists(_docId)
        onlyParticipant(_docId)
        returns (
            uint256 id,
            string memory name,
            string memory description,
            string memory documentNo,
            string memory ipfsHash,
            address owner,
            address[] memory approvers,
            bool completed,
            uint256 timestamp,
            uint256 approvalCount
        )
    {
        Document storage doc = documents[_docId];
        return (
            doc.id,
            doc.name,
            doc.description,
            doc.documentNo,
            doc.ipfsHash,
            doc.owner,
            doc.approvers,
            doc.completed,
            doc.timestamp,
            doc.approvalCount
        );
    }
    
    /**
     * @dev Get all document IDs associated with the caller
     */
    function getMyDocumentIds() external view returns (uint256[] memory) {
        return userDocuments[msg.sender];
    }
    
    /**
     * @dev Check if a specific address has approved a document
     */
    function hasAddressApproved(uint256 _docId, address _approver)
        external
        view
        documentExists(_docId)
        returns (bool)
    {
        return hasApproved[_docId][_approver];
    }
    
    /**
     * @dev Check if the caller is an approver of a document
     */
    function isApprover(uint256 _docId) external view documentExists(_docId) returns (bool) {
        return _isApprover(_docId, msg.sender);
    }
    
    /**
     * @dev Get total number of documents created
     */
    function getTotalDocuments() external view returns (uint256) {
        return documentCounter;
    }
    
    // ============================================================
    // INTERNAL HELPERS
    // ============================================================
    
    function _isParticipant(uint256 _docId, address _user) internal view returns (bool) {
        if (documents[_docId].owner == _user) return true;
        return _isApprover(_docId, _user);
    }
    
    function _isApprover(uint256 _docId, address _user) internal view returns (bool) {
        address[] storage approvers = documents[_docId].approvers;
        for (uint256 i = 0; i < approvers.length; i++) {
            if (approvers[i] == _user) return true;
        }
        return false;
    }
}
